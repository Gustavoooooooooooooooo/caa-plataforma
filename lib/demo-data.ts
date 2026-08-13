/**
 * Dados de demonstração usados antes de uma família cadastrar o próprio conteúdo.
 * Eles deixam a banca testar todas as telas sem depender de uma conta pronta.
 */

export type PecsCard = {
  id: string;
  label: string;
  emoji: string;
  category: "pessoas" | "verbos" | "alimentos" | "objetos" | "lugares" | "sentimentos";
  grammar: "pessoa" | "verbo" | "objeto" | "lugar" | "sentimento";
  color: "green" | "yellow" | "pink" | "blue" | "purple";
};

export const pecsCards: PecsCard[] = [
  { id: "eu", label: "Eu", emoji: "🙋", category: "pessoas", grammar: "pessoa", color: "green" },
  { id: "mae", label: "Mamãe", emoji: "👩", category: "pessoas", grammar: "pessoa", color: "green" },
  { id: "pai", label: "Papai", emoji: "👨", category: "pessoas", grammar: "pessoa", color: "green" },
  { id: "quero", label: "Quero", emoji: "👉", category: "verbos", grammar: "verbo", color: "pink" },
  { id: "comer", label: "Comer", emoji: "🍽️", category: "verbos", grammar: "verbo", color: "pink" },
  { id: "beber", label: "Beber", emoji: "🥤", category: "verbos", grammar: "verbo", color: "pink" },
  { id: "agua", label: "Água", emoji: "💧", category: "alimentos", grammar: "objeto", color: "blue" },
  { id: "suco", label: "Suco", emoji: "🧃", category: "alimentos", grammar: "objeto", color: "yellow" },
  { id: "lanche", label: "Lanche", emoji: "🥪", category: "alimentos", grammar: "objeto", color: "yellow" },
  { id: "banheiro", label: "Banheiro", emoji: "🚻", category: "lugares", grammar: "lugar", color: "blue" },
  { id: "casa", label: "Casa", emoji: "🏠", category: "lugares", grammar: "lugar", color: "blue" },
  { id: "feliz", label: "Feliz", emoji: "😊", category: "sentimentos", grammar: "sentimento", color: "purple" },
  { id: "triste", label: "Triste", emoji: "😢", category: "sentimentos", grammar: "sentimento", color: "purple" },
  { id: "ajuda", label: "Ajuda", emoji: "🤝", category: "objetos", grammar: "objeto", color: "green" },
];

export const learningTrails = [
  { id: "banheiro", title: "Ir ao banheiro", emoji: "🚻", cards: 8, minutes: 5, progress: 75, color: "blue" },
  { id: "comida", title: "Pedir comida", emoji: "🍲", cards: 10, minutes: 7, progress: 45, color: "yellow" },
  { id: "bebida", title: "Pedir bebida", emoji: "🥤", cards: 8, minutes: 5, progress: 90, color: "blue" },
  { id: "roupa", title: "Vestir-se", emoji: "👕", cards: 12, minutes: 8, progress: 30, color: "purple" },
  { id: "escola", title: "Na escola", emoji: "🏫", cards: 14, minutes: 10, progress: 60, color: "pink" },
  { id: "sentimentos", title: "Sentimentos", emoji: "😊", cards: 10, minutes: 7, progress: 25, color: "green" },
];

export const progressSeries = [32, 38, 47, 55, 61, 70, 78];

