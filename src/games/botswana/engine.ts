import { Animal, ANIMALS, BotswanaCard, BotswanaState } from "./state";

export function createDeck(): BotswanaCard[] {
  const deck: BotswanaCard[] = [];
  for (const animal of ANIMALS) {
    for (let value = 0; value <= 5; value++) {
      deck.push({ animal, value });
    }
  }
  return deck;
}

export function shuffleDeck(deck: BotswanaCard[]): BotswanaCard[] {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

export function dealToPlayers(deck: BotswanaCard[], playerCount: number): BotswanaCard[][] {
  const hands: BotswanaCard[][] = Array.from({ length: playerCount }, () => []);
  deck.forEach((card, i) => hands[i % playerCount].push(card));
  return hands;
}

export function getPileValue(pile: BotswanaCard[]): number {
  if (pile.length === 0) return 0;
  return pile[pile.length - 1].value;
}

export function computeScores(state: BotswanaState): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const playerId of state.playerOrder) {
    let total = 0;
    for (const animal of ANIMALS) {
      const value = getPileValue(state.animalPiles[animal]);
      const count = state.figurines[playerId]?.[animal] ?? 0;
      total += value * count;
    }
    scores[playerId] = total;
  }
  return scores;
}

export function getWinners(scores: Record<string, number>): string[] {
  const max = Math.max(...Object.values(scores));
  return Object.entries(scores)
    .filter(([, s]) => s === max)
    .map(([id]) => id);
}

export function advancePlayer(state: BotswanaState): BotswanaState {
  const idx = state.playerOrder.indexOf(state.currentPlayerId);
  const next = (idx + 1) % state.playerOrder.length;
  return { ...state, currentPlayerId: state.playerOrder[next], turnPhase: "play_card" };
}

export function hasCenterFigurines(centerFigurines: Record<Animal, number>): boolean {
  return ANIMALS.some((a) => centerFigurines[a] > 0);
}
