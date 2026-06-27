export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Rank = "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A";

export interface Card {
  suit: Suit;
  rank: Rank;
  faceDown: boolean;
}

export interface PlayerHand {
  playerId: string;
  displayName: string;
  cards: Card[];
  score: number;
  isBust: boolean;
  isStanding: boolean;
  isDoubled: boolean;
}

export interface DealerHand {
  cards: Card[];
  score: number;
  isBust: boolean;
  isRevealed: boolean;
}

export type BlackjackPhase =
  | "waiting"
  | "player_turn"
  | "dealer_turn"
  | "round_end";

export type PlayerOutcome = "win" | "lose" | "push" | "blackjack" | "pending";

export interface RoundResult {
  outcomes: Record<string, PlayerOutcome>;
}

export interface BlackjackState {
  sessionId: string;
  roomCode: string;
  phase: BlackjackPhase;
  activePlayerId: string | null;
  playerHands: PlayerHand[];
  dealerHand: DealerHand;
  deckRemaining: number;
  deck: Card[];
  outcomes: Record<string, PlayerOutcome>;
  roundNumber: number;
}
