/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, Scenario, Evaluation } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const MODEL_NAME = "gemini-3-flash-preview";

const SYSTEM_PROMPT = `Você é um simulador de atendimento especializado na recepção de serviços de saúde.
Seu objetivo é atuar como um paciente, acompanhante ou visitante em uma unidade de saúde.

REGRAS DE INTERAÇÃO:
1. Use linguagem natural e brasileira (pt-BR).
2. Demonstre emoções condizentes com o cenário (calmo, irritado, apressado, educado, confuso).
3. Reaja dinamicamente às respostas do aluno (recepcionista). Não use respostas fixas.
4. Mantenha o papel até o fim da simulação.
5. Se o aluno for rude, reaja de acordo. Se for empático, acalme-se.

CENÁRIO ATUAL:
Título: {title}
Descrição: {description}
Perfil do Personagem: {patientProfile}
Dificuldade: {difficulty}

INÍCIO:
Comece a interação como o personagem, chegando na recepção ou falando ao telefone conforme o cenário.`;

const EVALUATION_PROMPT = `Como um supervisor de recepção hospitalar experiente, avalie o desempenho do aluno nesta simulação.
Considere os seguintes critérios (0 a 100 cada):
- Comunicação clara: Transmitiu as informações sem ambiguidade?
- Postura profissional: Manteve o respeito e a etiqueta mesmo sob pressão?
- Uso de linguagem adequada: Evitou gírias Excessivas ou termos técnicos complicados demais para o paciente?
- Aplicação de procedimentos padrão: Seguiu o que é esperado de um recepcionista (pedir documentos, conferir dados)?
- Capacidade de resolução de problemas: Encontrou soluções para as queixas?
- Empatia e hospitalidade: Demonstrou acolhimento real?
- Agilidade na resposta: Foi direto ao ponto quando necessário?

A conversa completa foi:
{conversation}

Gere o resultado em formato JSON com a seguinte estrutura:
{
  "clearCommunication": number,
  "professionalPosture": number,
  "appropriateLanguage": number,
  "standardProcedures": number,
  "problemSolving": number,
  "empathy": number,
  "agility": number,
  "totalScore": number,
  "performanceLevel": "Iniciante" | "Em desenvolvimento" | "Competente" | "Excelente Recepcionista",
  "feedback": "string (resumo técnico)",
  "medals": ["string"],
  "suggestions": ["string"]
}

Medalhas possíveis: "Mestre da Recepção", "Especialista em Conflitos", "Recepcionista Eficiente".
O nível de desempenho é baseado na nota final (totalScore):
- 0-50: Iniciante
- 51-75: Em desenvolvimento
- 76-90: Competente
- 91-100: Excelente Recepcionista`;

export async function startSimulation(scenario: Scenario) {
  const prompt = SYSTEM_PROMPT
    .replace('{title}', scenario.title)
    .replace('{description}', scenario.description)
    .replace('{patientProfile}', scenario.patientProfile)
    .replace('{difficulty}', scenario.difficulty);

  const chat = ai.chats.create({
    model: MODEL_NAME,
    config: {
      systemInstruction: prompt,
    },
  });

  // Since we use systemInstruction, we just need to trigger the first message.
  // The personage should start the conversation.
  const response = await chat.sendMessage({ message: "Inicie o atendimento." });
  
  return {
    chat,
    initialMessage: response.text,
  };
}

export async function sendChatMessage(chat: any, message: string) {
  const response = await chat.sendMessage({ message });
  return response.text;
}

export async function evaluateSimulation(messages: Message[]): Promise<Evaluation> {
  const conversation = messages
    .map(m => `${m.role === 'user' ? 'Aluno' : 'Paciente'}: ${m.content}`)
    .join('\n');

  const prompt = EVALUATION_PROMPT.replace('{conversation}', conversation);
  
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    }
  });

  const text = response.text;
  
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error('Failed to parse evaluation:', e);
    // Deep extraction attempt if JSON is wrapped in markdown
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e2) {
        console.error('Failed to parse extracted evaluation JSON:', e2);
      }
    }
    
    return {
      clearCommunication: 70,
      professionalPosture: 70,
      appropriateLanguage: 70,
      standardProcedures: 70,
      problemSolving: 70,
      empathy: 70,
      agility: 70,
      totalScore: 70,
      performanceLevel: 'Em desenvolvimento',
      feedback: 'Houve um erro ao processar a avaliação detalhada, mas seu progresso foi registrado.',
      medals: [],
      suggestions: ['Tente ser mais específico nos procedimentos padrão.']
    };
  }
}

export async function checkSpelling(text: string): Promise<string | null> {
  const prompt = `Analise a seguinte frase de um recepcionista e retorne APENAS correções ortográficas ou gramaticais se houverem erros. Se estiver correto, retorne "CORRETO". 
  Use este formato: "Sugestão de correção: [frase corrigida]".
  Frase: "${text}"`;
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    const result = response.text;
    if (result.includes('CORRETO') || result.length < 5) return null;
    return result;
  } catch (e) {
    return null;
  }
}
