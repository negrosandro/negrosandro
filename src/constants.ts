/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Scenario } from './types';

export const SCENARIOS: Scenario[] = [
  // SITUAÇÕES COMUNS (Básico)
  {
    id: 'c1',
    title: 'Cadastro de Novo Paciente',
    type: 'Comum',
    difficulty: 'Básico',
    description: 'Um paciente chega pela primeira vez à unidade.',
    patientProfile: 'Paciente calmo, mas um pouco apressado para não perder o ônibus.'
  },
  {
    id: 'c2',
    title: 'Agendamento de Consulta',
    type: 'Comum',
    difficulty: 'Básico',
    description: 'O paciente solicita uma consulta presencialmente.',
    patientProfile: 'Educado, quer saber a melhor data para ele.'
  },
  {
    id: 'c3',
    title: 'Verificação de Convênio',
    type: 'Comum',
    difficulty: 'Básico',
    description: 'Verificar autorização antes de um procedimento.',
    patientProfile: 'Paciente tranquilo, mas não entende muito de convênios.'
  },
  {
    id: 'c4',
    title: 'Entrega de Resultados',
    type: 'Comum',
    difficulty: 'Básico',
    description: 'Paciente retorna para retirar laudos.',
    patientProfile: 'Discreto, quer apenas pegar o resultado e sair.'
  },
  {
    id: 'c5',
    title: 'Atualização de Dados',
    type: 'Comum',
    difficulty: 'Básico',
    description: 'Paciente informa mudança de endereço.',
    patientProfile: 'Prestativo, quer manter tudo organizado.'
  },
  {
    id: 'c6',
    title: 'Recepção de Visitas',
    type: 'Comum',
    difficulty: 'Básico',
    description: 'Acompanhante quer visitar paciente internado.',
    patientProfile: 'Preocupado com o familiar, mas respeitoso.'
  },
  {
    id: 'c7',
    title: 'Orientação de Setor',
    type: 'Comum',
    difficulty: 'Básico',
    description: 'Paciente está perdido procurando a sala de exames.',
    patientProfile: 'Um senhor idoso, muito simpático mas um pouco confuso com as placas.'
  },
  {
    id: 'c8',
    title: 'Dúvida sobre Preparo',
    type: 'Comum',
    difficulty: 'Básico',
    description: 'Paciente liga para saber se precisa de jejum.',
    patientProfile: 'Metódico, está anotando tudo em um papel.'
  },

  // SITUAÇÕES DESAFIADORAS (Intermediário)
  {
    id: 'd1',
    title: 'Recusa de Convênio',
    type: 'Desafiador',
    difficulty: 'Intermediário',
    description: 'Plano com cobertura suspensa ou não autorizada.',
    patientProfile: 'Frustrado, começa a reclamar do valor que paga no plano.'
  },
  {
    id: 'd2',
    title: 'Paciente Desorientado',
    type: 'Desafiador',
    difficulty: 'Intermediário',
    description: 'Pessoa chega sozinha, sem documentos e confusa.',
    patientProfile: 'Fala frases desconexas, parece perdido.'
  },
  {
    id: 'd3',
    title: 'Confidencialidade',
    type: 'Desafiador',
    difficulty: 'Intermediário',
    description: 'Familiar solicita informações sigilosas sem autorização.',
    patientProfile: 'Insistente, diz que é parente próximo e tem direito.'
  },
  {
    id: 'd4',
    title: 'Erro de Agendamento',
    type: 'Desafiador',
    difficulty: 'Intermediário',
    description: 'Consulta não consta no sistema ou resultado extraviado.',
    patientProfile: 'Irritado, pois perdeu o dia de trabalho para vir.'
  },
  {
    id: 'd5',
    title: 'Exame não Autorizado',
    type: 'Desafiador',
    difficulty: 'Intermediário',
    description: 'O convênio negou o código do exame solicitado.',
    patientProfile: 'Inseguro, com medo de não conseguir fazer o tratamento.'
  },
  {
    id: 'd6',
    title: 'Acompanhante Intrometido',
    type: 'Desafiador',
    difficulty: 'Intermediário',
    description: 'Acompanhante tenta responder pelo paciente o tempo todo.',
    patientProfile: 'Acompanhante autoritário que interrompe a triagem.'
  },
  {
    id: 'd7',
    title: 'Reclamação de Ar-condicionado',
    type: 'Desafiador',
    difficulty: 'Intermediário',
    description: 'Paciente reclama muito do frio na recepção.',
    patientProfile: 'Sensível, diz que a unidade não se importa com o conforto.'
  },
  {
    id: 'd8',
    title: 'Perda de Senha',
    type: 'Desafiador',
    difficulty: 'Intermediário',
    description: 'Paciente perdeu a senha e acha que foi passado para trás.',
    patientProfile: 'Desconfiado, acha que outros pacientes furaram a fila.'
  },

  // SITUAÇÕES CRÍTICAS (Avançado)
  {
    id: 'cr1',
    title: 'Familiar Agressivo',
    type: 'Crítico',
    difficulty: 'Avançado',
    description: 'Espera prolongada gerando hostilidade.',
    patientProfile: 'Gritando na recepção, exigindo atendimento imediato.'
  },
  {
    id: 'cr2',
    title: 'Sofrimento Agudo',
    type: 'Crítico',
    difficulty: 'Avançado',
    description: 'Paciente com dor intensa ou dificuldade respiratória.',
    patientProfile: 'Gemendo de dor, com a mão no peito, pálido.'
  },
  {
    id: 'cr3',
    title: 'Surto Comportamental',
    type: 'Crítico',
    difficulty: 'Avançado',
    description: 'Comportamento agitado e ameaçador.',
    patientProfile: 'Andando de um lado para o outro, falando alto e gesticulando muito.'
  },
  {
    id: 'cr4',
    title: 'Tentativa de Suborno',
    type: 'Crítico',
    difficulty: 'Avançado',
    description: 'Paciente tenta pagar por fora para ser atendido antes.',
    patientProfile: 'Diz que é "amigo do dono" e quer privilégios.'
  },
  {
    id: 'cr5',
    title: 'Ameaça de Processo',
    type: 'Crítico',
    difficulty: 'Avançado',
    description: 'Paciente ameaça processar a unidade por demora.',
    patientProfile: 'Filmando tudo com o celular e gritando sobre direitos.'
  },
  {
    id: 'cr6',
    title: 'Queda na Recepção',
    type: 'Crítico',
    difficulty: 'Avançado',
    description: 'Paciente idoso cai ao tentar sentar.',
    patientProfile: 'No chão, desorientado e com dor no quadril.'
  },
  {
    id: 'cr7',
    title: 'Parada Cardiorrespiratória',
    type: 'Crítico',
    difficulty: 'Avançado',
    description: 'Acompanhante grita que o paciente parou de respirar.',
    patientProfile: 'Paciente inconsciente na cadeira de rodas.'
  },
  {
    id: 'cr8',
    title: 'Invasão de Consultório',
    type: 'Crítico',
    difficulty: 'Avançado',
    description: 'Paciente tenta entrar à força na sala do médico.',
    patientProfile: 'Diz que não aguenta mais esperar e o médico está "batendo papo".'
  },

  // SEGRETO
  {
    id: 's1',
    title: 'Hotel Lotado – Alta Temporada',
    type: 'Comum',
    difficulty: 'Secreto',
    description: 'Fluxo altíssimo de pacientes, sistema lento e muitos problemas simultâneos.',
    patientProfile: 'Vários pacientes falando ao mesmo tempo, todos com pressa.'
  }
];
