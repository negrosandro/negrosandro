/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { 
  User, 
  ChevronRight, 
  Clock, 
  Send, 
  Moon, 
  Sun, 
  Plus, 
  Minus, 
  Trophy, 
  Star, 
  MessageCircle, 
  Copy, 
  X, 
  FileText, 
  ArrowLeft,
  Medal,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { Difficulty, Message, Scenario, Evaluation, SimulationResult } from './types';
import { SCENARIOS } from './constants';
import { startSimulation, sendChatMessage, evaluateSimulation, checkSpelling } from './services/geminiService';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [screen, setScreen] = useState<'home' | 'simulation' | 'evaluation' | 'report'>('home');
  const [studentName, setStudentName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Básico');
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [showFullChat, setShowFullChat] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [history, setHistory] = useState<SimulationResult[]>([]);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Dark Mode Sync
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Sync scroll
  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current;
      // Use setTimeout to allow DOM to finish rendering
      const timeoutId = setTimeout(() => {
        scrollContainer.scrollTo({
          top: scrollContainer.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [messages, isTyping]);

  // Timer
  useEffect(() => {
    if (screen === 'simulation' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleEndSimulation();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [screen, timeLeft]);

  const handleStartSimulation = async () => {
    if (!studentName) {
      alert('Por favor, digite seu nome.');
      return;
    }

    const availableScenarios = SCENARIOS.filter(s => s.difficulty === difficulty);
    const randomScenario = availableScenarios[Math.floor(Math.random() * availableScenarios.length)];
    
    setCurrentScenario(randomScenario);
    setScreen('simulation');
    setMessages([]);
    setTimeLeft(300);
    setIsTyping(true);

    try {
      const { chat, initialMessage } = await startSimulation(randomScenario);
      chatRef.current = chat;
      setMessages([{ role: 'assistant', content: initialMessage, timestamp: Date.now() }]);
    } catch (error) {
      console.error(error);
      alert('Erro ao iniciar simulação. Tente novamente.');
      setScreen('home');
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isTyping) return;

    const userMsg: Message = { role: 'user', content: inputText, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setSuggestion(null);
    setInputText('');
    setIsTyping(true);

    try {
      // Async spell check (optional, don't block chat)
      checkSpelling(userMsg.content).then(s => setSuggestion(s));

      const response = await sendChatMessage(chatRef.current, userMsg.content);
      setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: Date.now() }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: '*Paciente parece não ter ouvido...*', timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleEndSimulation = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setScreen('evaluation');
    setIsTyping(true);
    
    try {
      const evalData = await evaluateSimulation(messages);
      setEvaluation(evalData);
      
      const result: SimulationResult = {
        id: Math.random().toString(36).substr(2, 9),
        studentName,
        scenario: currentScenario!,
        messages: [...messages],
        evaluation: evalData,
        date: Date.now()
      };
      setHistory(prev => [result, ...prev]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const copyConversation = () => {
    const text = messages
      .map(m => `${m.role === 'user' ? 'Recepcionista' : 'Paciente'}: ${m.content}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    alert('Conversa copiada!');
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getStars = (score: number) => {
    const stars = Math.ceil(score / 20);
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={cn("w-5 h-5", i < stars ? "fill-yellow-400 text-yellow-400" : "text-gray-300")} />
    ));
  };

  return (
    <div 
      className={cn(
        "min-h-screen font-sans transition-colors duration-300 flex flex-col",
        isDarkMode ? "bg-slate-950 text-slate-100 dark" : "bg-slate-50 text-slate-900"
      )}
      style={{ fontSize: `${fontSize}px` }}
    >
      {/* V-Libras Integration */}
      <div {...{vw: "true"}} className="enabled">
        <div {...{"vw-access-button": "true"}} className="active"></div>
        <div {...{"vw-plugin-wrapper": "true"}}>
          <div className="vw-plugin-top-wrapper"></div>
        </div>
      </div>

      {/* Top Navigation */}
      <nav className="h-16 flex items-center justify-between px-6 sm:px-8 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 z-10 sticky top-0">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-600/20">A+</div>
          <div>
            <h1 className="text-sm sm:text-lg font-bold leading-none tracking-tight">AtendSaúde</h1>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Simulador de Recepção na Saúde</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Accessibility Controls */}
          <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-900 rounded-full p-1">
            <button 
              onClick={() => setFontSize(prev => Math.max(prev - 2, 12))}
              className="px-3 py-1 text-sm font-medium hover:bg-white dark:hover:bg-slate-800 rounded-full transition-all text-slate-600 dark:text-slate-400"
            >
              -
            </button>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 px-1">FONTE</span>
            <button 
              onClick={() => setFontSize(prev => Math.min(prev + 2, 24))}
              className="px-3 py-1 text-sm font-medium hover:bg-white dark:hover:bg-slate-800 rounded-full transition-all text-slate-600 dark:text-slate-400"
            >
              +
            </button>
          </div>
          
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full text-slate-600 dark:text-slate-400 transition-colors"
            title="Mudar tema"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {screen !== 'home' && (
            <>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Nível: {difficulty}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest truncate max-w-[100px]">{studentName}</span>
              </div>
            </>
          )}
        </div>
      </nav>

      {/* Main Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar Status (Only in simulation) */}
        <AnimatePresence>
          {screen === 'simulation' && (
            <motion.aside 
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="w-72 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 p-6 hidden lg:flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="mb-8">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">Cronômetro</label>
                  <div className={cn(
                    "text-4xl font-light tabular-nums mb-1",
                    timeLeft < 30 ? "text-red-500 animate-pulse" : "text-slate-800 dark:text-slate-100"
                  )}>
                    {formatTime(timeLeft)}
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-900 h-1.5 mt-2 rounded-full overflow-hidden">
                    <motion.div 
                      className={cn("h-full", timeLeft < 30 ? "bg-red-500" : "bg-blue-600")}
                      initial={{ width: "100%" }}
                      animate={{ width: `${(timeLeft / 300) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Cenário</label>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-1 italic leading-relaxed">
                      "{currentScenario?.title}"
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                       {currentScenario?.description}
                    </p>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2">Foco Educacional</label>
                    <ul className="mt-2 space-y-2">
                      {[
                        "Acolhimento humanizado",
                        "Postura técnica e ética",
                        "Resolução de conflitos",
                        "Eficiência no processo"
                      ].map(f => (
                        <li key={f} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 mt-8">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase text-center">Simulador Educacional v1.0</p>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Content Section */}
        <main className={cn(
          "flex-1 relative flex flex-col items-center",
          screen === 'simulation' 
            ? "bg-linear-to-b from-[#416691] to-[#B6C3D1] dark:from-slate-900 dark:to-slate-800 overflow-hidden" 
            : "bg-slate-50 dark:bg-slate-900/40 overflow-y-auto"
        )}>
          <div className={cn(
            "w-full max-w-4xl px-4 py-8 flex-1 flex flex-col items-center",
            screen === 'simulation' && "py-4 md:py-8"
          )}>
            <AnimatePresence mode="wait">
              
              {/* SCREEN: HOME */}
              {screen === 'home' && (
                <motion.div 
                  key="home"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full max-w-xl space-y-12 text-center my-auto"
                >
                  <div className="space-y-3">
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', damping: 10 }}
                      className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-3xl font-black mx-auto mb-6 shadow-xl shadow-blue-600/30"
                    >
                      A+
                    </motion.div>
                    <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                      Seja bem-vindo!
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-lg leading-relaxed">
                      Simulador profissional para recepcionistas de saúde.<br/>Teste suas habilidades em cenários do mundo real.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 space-y-8 text-left">
                    <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Identificação do Aluno</label>
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                          type="text" 
                          placeholder="Digite seu nome" 
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Selecione o Nível</label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Básico', 'Intermediário', 'Avançado', 'Secreto'] as Difficulty[])
                          .filter(d => d !== 'Secreto' || studentName.toLowerCase().includes('sandro'))
                          .map((d) => (
                            <button
                              key={d}
                              onClick={() => setDifficulty(d)}
                              className={cn(
                                "py-4 px-4 rounded-2xl border-2 transition-all font-bold group relative overflow-hidden",
                                difficulty === d 
                                  ? (d === 'Secreto' ? "bg-slate-900 border-slate-900 text-white" : "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/30") 
                                  : "bg-transparent border-slate-100 dark:border-slate-800 hover:border-blue-100 dark:hover:border-blue-900/40 text-slate-500 dark:text-slate-400"
                              )}
                            >
                              <span className="relative z-10">{d}</span>
                              {d === 'Secreto' && difficulty !== 'Secreto' && <div className="absolute inset-0 bg-slate-200 dark:bg-slate-900 opacity-20" />}
                            </button>
                          ))}
                      </div>
                    </div>

                    <button 
                      onClick={handleStartSimulation}
                      className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-xl shadow-blue-600/20"
                    >
                      Iniciar Atendimento
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* SCREEN: SIMULATION (CHAT) */}
              {screen === 'simulation' && (
                <motion.div 
                  key="simulation"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex flex-col"
                >
                  {/* Mobile Timer */}
                  <div className="lg:hidden w-full flex justify-center mb-4 sticky top-0 z-30 pt-2 pb-4 bg-[#416691]/80 backdrop-blur-md dark:bg-slate-900/80 -mx-4 px-4">
                    <div className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-2xl font-mono font-bold text-lg shadow-lg border",
                      timeLeft < 30 ? "bg-red-50 text-red-600 border-red-200 animate-pulse" : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-100 dark:border-slate-700"
                    )}>
                      <Clock className="w-5 h-5" />
                      {formatTime(timeLeft)}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto px-2 space-y-6 mb-24 pb-8 scroll-smooth" ref={scrollRef}>
                    {messages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className={cn(
                          "flex items-start gap-3",
                          msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                        )}
                      >
                        <div className={cn(
                          "w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-[10px] font-black",
                          msg.role === 'user' ? "bg-blue-600 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                        )}>
                          {msg.role === 'user' ? studentName[0].toUpperCase() : 'P'}
                        </div>
                        <div className={cn(
                          "max-w-[75%] p-4 shadow-sm text-sm leading-relaxed",
                          msg.role === 'user' 
                            ? "bg-blue-600 text-white rounded-[20px_20px_0_20px]" 
                            : "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-[20px_20px_20px_0]"
                        )}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={cn(
                              "text-[10px] font-black uppercase tracking-widest",
                              msg.role === 'user' ? "text-blue-200" : "text-slate-400"
                            )}>
                              {msg.role === 'user' ? 'Você (Recepcionista)' : 'Paciente'}
                            </span>
                          </div>
                          <Markdown>{msg.content}</Markdown>
                        </div>
                      </motion.div>
                    ))}
                    {isTyping && (
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" />
                          <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s] mx-0.5" />
                          <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase italic">Digitando...</span>
                      </div>
                    )}
                    {suggestion && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 p-4 rounded-2xl text-xs text-amber-700 dark:text-amber-300 italic flex gap-3"
                      >
                        <div className="w-5 h-5 bg-amber-200 dark:bg-amber-800 rounded-full flex items-center justify-center shrink-0 uppercase font-black text-[10px]">!</div>
                        {suggestion}
                      </motion.div>
                    )}
                  </div>

                  {/* Fixed Bottom Input */}
                  <div className="fixed bottom-12 left-0 right-0 lg:left-72 z-20 px-4 pb-4">
                    <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-2xl shadow-slate-200/60 dark:shadow-none border border-slate-100 dark:border-slate-700">
                      <form onSubmit={handleSendMessage} className="flex gap-3">
                        <input 
                          type="text"
                          placeholder="Digite aqui o atendimento técnico..."
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                        />
                        <button 
                          type="submit"
                          disabled={isTyping}
                          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-8 rounded-2xl font-black text-sm transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
                        >
                          Enviar
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                      <div className="flex justify-between items-center mt-3 px-2">
                        <div className="flex gap-4 w-full justify-between">
                          <button onClick={() => setShowFullChat(true)} className="text-[10px] flex items-center gap-1.5 font-bold text-slate-500 hover:text-blue-600 uppercase tracking-widest">
                            <MessageCircle className="w-3.5 h-3.5" />
                            Histórico
                          </button>
                          <button onClick={handleEndSimulation} className="text-[10px] flex items-center gap-1.5 font-bold text-red-400 hover:text-red-500 uppercase tracking-widest">
                            <X className="w-3.5 h-3.5" />
                            Sair
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SCREEN: EVALUATION */}
              {screen === 'evaluation' && (
                <motion.div 
                  key="evaluation"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full max-w-2xl space-y-8 my-auto"
                >
                  {!evaluation ? (
                    <div className="text-center space-y-6 py-20">
                      <div className="w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto shadow-xl shadow-blue-500/20" />
                      <div>
                        <p className="font-black text-xl text-slate-900 dark:text-white uppercase tracking-tight">Analisando sua Performance</p>
                        <p className="text-slate-400 text-sm mt-2">O supervisor está avaliando seu atendimento...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <div className="text-center space-y-4">
                        <motion.div 
                          initial={{ y: -20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.2 }}
                          className="w-24 h-24 bg-amber-50 dark:bg-amber-900/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-amber-500/20"
                        >
                          <Trophy className="w-12 h-12 text-amber-500" />
                        </motion.div>
                        <h2 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Resultado do Treinamento</h2>
                        <div className="flex justify-center gap-2">{getStars(evaluation.totalScore)}</div>
                        <div className="text-6xl font-black text-blue-600 dark:text-blue-400 tabular-nums">
                          <span className="text-xl text-slate-400 dark:text-slate-500 font-bold align-middle mr-2">Média:</span>
                          {evaluation.totalScore}<span className="text-xl text-slate-300 dark:text-slate-600">/100</span>
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 space-y-10 shadow-2xl shadow-slate-200/50 dark:shadow-none">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
                          {Object.entries({
                            "Comunicação": evaluation.clearCommunication,
                            "Postura": evaluation.professionalPosture,
                            "Linguagem": evaluation.appropriateLanguage,
                            "Empatia": evaluation.empathy,
                            "Resolução": evaluation.problemSolving,
                            "Agilidade": evaluation.agility
                          }).map(([label, score]) => (
                            <div key={label} className="space-y-2">
                              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                                <span>{label}</span>
                                <span>{score}%</span>
                              </div>
                              <div className="h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${score}%` }}
                                  className="h-full bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.4)]" 
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="pt-8 border-t border-slate-100 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Award className="w-4 h-4 text-blue-500" />
                              <span className="font-black uppercase text-[10px] text-slate-400 tracking-widest">Feedback Técnico</span>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic border-l-4 border-blue-500/20 pl-4">
                              "{evaluation.feedback}"
                            </p>
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Medal className="w-4 h-4 text-blue-500" />
                              <span className="font-black uppercase text-[10px] text-slate-400 tracking-widest">Nível Alcançado</span>
                            </div>
                            <p className="text-xl font-black text-slate-900 dark:text-white capitalize">{evaluation.performanceLevel}</p>
                          </div>
                        </div>

                        {evaluation.medals.length > 0 && (
                          <div className="pt-8 border-t border-slate-100 dark:border-slate-700">
                            <span className="font-black uppercase text-[10px] text-slate-400 tracking-widest block mb-4">Medalhas e Conquistas</span>
                            <div className="flex flex-wrap gap-3">
                              {evaluation.medals.map(m => (
                                <span key={m} className="px-4 py-2 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 text-[10px] font-black rounded-xl flex items-center gap-2 border border-amber-200/50">
                                  <Star className="w-3 h-3 fill-current" />
                                  {m.toUpperCase()}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4">
                        <button 
                          onClick={() => setScreen('home')}
                          className="flex-1 py-5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl font-black text-sm uppercase tracking-widest transition-all"
                        >
                          Voltar ao Início
                        </button>
                        <button 
                          onClick={() => setShowFullChat(true)}
                          className="flex-1 py-5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-amber-600 rounded-2xl font-black text-sm uppercase tracking-widest transition-all border border-amber-100 dark:border-amber-900/50 flex items-center justify-center gap-2"
                        >
                          <MessageCircle className="w-5 h-5" />
                          Rever Conversa
                        </button>
                        <button 
                          onClick={() => setScreen('report')}
                          className="flex-1 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-600/30 transition-all"
                        >
                          Relatório Final
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* SCREEN: REPORT */}
              {screen === 'report' && (
                <motion.div 
                  key="report"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="w-full max-w-3xl space-y-10 my-auto"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setScreen('home')}
                        className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-2xl transition-all shadow-sm"
                      >
                        <ArrowLeft className="w-6 h-6" />
                      </button>
                      <h2 className="text-3xl font-black uppercase tracking-tight">Painel do Aluno</h2>
                    </div>
                    <div className="flex gap-2">
                       <button 
                          onClick={() => setScreen('home')}
                          className="px-6 py-3 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all"
                        >
                          Recomeçar
                        </button>
                       <button className="px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">PDF</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-2">
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Aluno Solicitante</span>
                       <p className="text-2xl font-black text-slate-900 dark:text-white uppercase">{studentName}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-2">
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Aproveitamento</span>
                       <p className="text-2xl font-black text-blue-600">{history.length > 0 ? Math.round(history.reduce((a, b) => a + b.evaluation.totalScore, 0) / history.length) : 0}% Médio</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="font-black text-slate-400 uppercase text-[10px] tracking-[0.2em] px-2">Registros de Simulação</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {history.length === 0 ? (
                        <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 text-center text-slate-400">
                          <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
                          <p className="font-bold">Nenhum registro encontrado.</p>
                        </div>
                      ) : (
                        history.map((h) => (
                          <div key={h.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 flex justify-between items-center group hover:border-blue-200 dark:hover:border-blue-800 transition-all shadow-sm">
                            <div className="flex items-center gap-6">
                              <div className={cn(
                                "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg",
                                h.evaluation.totalScore > 80 ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-600"
                              )}>
                                {h.evaluation.totalScore}
                              </div>
                              <div>
                                <p className="font-black text-sm uppercase tracking-tight">{h.scenario.title}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">{new Date(h.date).toLocaleDateString()} • {h.scenario.difficulty}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] uppercase font-black text-blue-500 tracking-widest">{h.evaluation.performanceLevel}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  
                  <div className="bg-blue-600 p-10 rounded-[40px] text-white space-y-6 shadow-2xl shadow-blue-600/30">
                    <div className="flex items-center gap-4">
                      <Award className="w-8 h-8 text-blue-200" />
                      <h3 className="text-xl font-black uppercase tracking-tight">Plano de Evolução</h3>
                    </div>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {(history[0]?.evaluation?.suggestions || [
                        "Priorize o acolhimento imediato em casos críticos.",
                        "Mantenha a firmeza técnica em quebras de sigilo.",
                        "Pratique a escuta ativa em pacientes nervosos."
                      ]).map((s, i) => (
                        <li key={i} className="text-sm flex gap-4 p-4 bg-white/10 rounded-2xl border border-white/10">
                          <span className="font-black text-blue-300">0{i+1}</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
          
          <div className="h-16 shrink-0" /> {/* Spacer for footer */}
        </main>
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 h-10 flex items-center justify-center bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 z-50">
        <p className="text-[8px] sm:text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-black">
          AtendSaúde © 2026 | Prof. Sandro Augusto
        </p>
      </footer>

      {/* MODAL: FULL CHAT */}
      <AnimatePresence>
        {showFullChat && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white dark:bg-slate-800 w-full max-w-2xl rounded-[40px] overflow-hidden flex flex-col shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] border border-slate-100 dark:border-slate-700"
            >
              <div className="p-8 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                <div>
                  <h3 className="font-black uppercase text-sm tracking-[0.2em] text-slate-400 mb-1">Transcrição Técnica</h3>
                  <p className="text-xl font-black">Histórico da Simulação</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={copyConversation} className="p-3 bg-slate-50 dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-600 dark:text-slate-400 hover:text-blue-600 rounded-2xl transition-all" title="Copiar conversa">
                    <Copy className="w-6 h-6" />
                  </button>
                  <button onClick={() => setShowFullChat(false)} className="p-3 bg-red-50 text-red-500 hover:bg-red-100 rounded-2xl transition-all">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-8 max-h-[50vh] space-y-8 bg-slate-50/50 dark:bg-slate-900/20">
                {messages.map((m, i) => (
                  <div key={i} className="flex gap-6">
                    <span className={cn(
                      "text-[10px] font-black uppercase tracking-widest pt-2 w-24 shrink-0",
                      m.role === 'user' ? "text-blue-500" : "text-slate-400"
                    )}>
                      {m.role === 'user' ? 'Recepcionista' : 'Paciente'}
                    </span>
                    <div className="flex-1 space-y-2">
                       <div className="text-sm bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm leading-relaxed">
                        {m.content}
                      </div>
                      <span className="text-[10px] text-slate-300 dark:text-slate-600 font-bold">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-8 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                <button 
                  onClick={() => setShowFullChat(false)}
                  className="px-8 py-4 bg-slate-900 text-white font-black text-sm uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-all"
                >
                  Concluir Visualização
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `
        .markdown-body p { margin-bottom: 0.5rem; }
        .markdown-body p:last-child { margin-bottom: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .dark ::-webkit-scrollbar-thumb { background: #334155; }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}} />
    </div>
  );
}
