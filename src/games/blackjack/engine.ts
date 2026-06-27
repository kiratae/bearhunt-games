import { Card, Rank, Suit } from "./state";

const SUITS: Suit[] = ["hearts", "diamonds", "clubs", "spades"];
const RANKS: Rank[] = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, faceDown: false });
    }
  }
  return deck;
}

export function shuffle(deck: Card[]): Card[] {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

export function dealCard(deck: Card[]): { card: Card; remainingDeck: Card[] } {
  const remaining = [...deck];
  const card = remaining.pop()!;
  return { card, remainingDeck: remaining };
}

export function rankValue(rank: Rank): number {
  if (["J", "Q", "K"].includes(rank)) return 10;
  if (rank === "A") return 11;
  return parseInt(rank, 10);
}

export function calculateScore(cards: Card[]): number {
  let score = 0;
  let aces = 0;
  for (const card of cards) {
    if (card.faceDown) continue;
    if (card.rank === "A") aces++;
    score += rankValue(card.rank);
  }
  while (score > 21 && aces > 0) {
    score -= 10;
    aces--;
  }
  return score;
}

export function isBust(score: number): boolean {
  return score > 21;
}

export function isBlackjack(cards: Card[]): boolean {
  return cards.length === 2 && calculateScore(cards) === 21;
}

export function shouldDealerDraw(score: number): boolean {
  return score < 17;
}
