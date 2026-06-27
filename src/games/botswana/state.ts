export type Animal = "elephant" | "hippo" | "lion" | "giraffe" | "zebra";

export const ANIMALS: Animal[] = ["elephant", "hippo", "lion", "giraffe", "zebra"];

export const ANIMAL_EMOJI: Record<Animal, string> = {
  elephant: "🐘",
  hippo: "🦛",
  lion: "🦁",
  giraffe: "🦒",
  zebra: "🦓",
};

export const ANIMAL_NAME: Record<Animal, string> = {
  elephant: "Elephant",
  hippo: "Hippo",
  lion: "Lion",
  giraffe: "Giraffe",
  zebra: "Zebra",
};

export const ANIMAL_COLORS: Record<
  Animal,
  { bg: string; bgLight: string; border: string; text: string; ring: string }
> = {
  elephant: { bg: "bg-slate-600",  bgLight: "bg-slate-800/60",  border: "border-slate-500",  text: "text-slate-100",  ring: "ring-slate-400"  },
  hippo:    { bg: "bg-purple-700", bgLight: "bg-purple-900/40", border: "border-purple-500", text: "text-purple-100", ring: "ring-purple-400" },
  lion:     { bg: "bg-amber-600",  bgLight: "bg-amber-900/40",  border: "border-amber-400",  text: "text-amber-100",  ring: "ring-amber-300"  },
  giraffe:  { bg: "bg-orange-600", bgLight: "bg-orange-900/40", border: "border-orange-500", text: "text-orange-100", ring: "ring-orange-400" },
  zebra:    { bg: "bg-zinc-500",   bgLight: "bg-zinc-800/60",   border: "border-zinc-400",   text: "text-zinc-100",   ring: "ring-zinc-300"   },
};

export interface BotswanaCard {
  animal: Animal;
  value: number; // 0–5
}

export interface BotswanaState {
  sessionId: string;
  roomCode: string;
  phase: "playing" | "round_end";
  currentPlayerId: string;
  playerOrder: string[];
  playerNames: Record<string, string>;
  hands: Record<string, BotswanaCard[]>;
  animalPiles: Record<Animal, BotswanaCard[]>; // top value = pile[pile.length - 1].value
  figurines: Record<string, Record<Animal, number>>;
  centerFigurines: Record<Animal, number>;
  scores: Record<string, number>; // this round's scores, populated at round_end
  cumulativeScores: Record<string, number>; // sum of all previous rounds (not including current)
  currentRound: number;
  totalRounds: number;
  turnPhase: "play_card" | "take_figurine";
  pendingGameEnd: boolean; // 6th card played; player still must take figurine
}

export interface BotswanaResult {
  scores: Record<string, number>;
  winners: string[];
}
