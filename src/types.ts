/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Difficulty = 'Básico' | 'Intermediário' | 'Avançado' | 'Secreto';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  patientProfile: string;
  difficulty: Difficulty;
  type: 'Comum' | 'Desafiador' | 'Crítico';
}

export interface Evaluation {
  clearCommunication: number;
  professionalPosture: number;
  appropriateLanguage: number;
  standardProcedures: number;
  problemSolving: number;
  empathy: number;
  agility: number;
  totalScore: number;
  performanceLevel: string;
  feedback: string;
  medals: string[];
  suggestions: string[];
}

export interface SimulationResult {
  id: string;
  studentName: string;
  scenario: Scenario;
  messages: Message[];
  evaluation: Evaluation;
  date: number;
}
