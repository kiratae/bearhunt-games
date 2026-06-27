import { GameModule, GameAction, PlayerInfo } from "@/games/types";
import {
  BlackjackState,
  PlayerHand,
  PlayerOutcome,
  RoundResult,
} from "./state";
import {
  createDeck,
  shuffle,
  dealCard,
  calculateScore,
  isBust,
  isBlackjack,
  shouldDealerDraw,
} from "./engine";

function nextActivePlayer(state: BlackjackState): string | null {
  const current = state.playerHands.find(
    (h) => !h.isStanding && !h.isBust
  );
  return current?.playerId ?? null;
}

function resolveRound(state: BlackjackState): BlackjackState {
  const dealerScore = calculateScore(state.dealerHand.cards);
  const outcomes: Record<string, PlayerOutcome> = {};

  for (const hand of state.playerHands) {
    if (hand.isBust) {
      outcomes[hand.playerId] = "lose";
    } else if (isBlackjack(hand.cards) && !isBlackjack(state.dealerHand.cards)) {
      outcomes[hand.playerId] = "blackjack";
    } else if (state.dealerHand.isBust) {
      outcomes[hand.playerId] = "win";
    } else if (hand.score > dealerScore) {
      outcomes[hand.playerId] = "win";
    } else if (hand.score < dealerScore) {
      outcomes[hand.playerId] = "lose";
    } else {
      outcomes[hand.playerId] = "push";
    }
  }

  const revealedDealer = {
    ...state.dealerHand,
    cards: state.dealerHand.cards.map((c) => ({ ...c, faceDown: false })),
    isRevealed: true,
  };

  return { ...state, phase: "round_end", activePlayerId: null, outcomes, dealerHand: revealedDealer };
}

function runDealerTurn(state: BlackjackState): BlackjackState {
  let s = {
    ...state,
    dealerHand: {
      ...state.dealerHand,
      cards: state.dealerHand.cards.map((c) => ({ ...c, faceDown: false })),
      isRevealed: true,
    },
  };

  while (shouldDealerDraw(calculateScore(s.dealerHand.cards))) {
    const { card, remainingDeck } = dealCard(s.deck);
    s = {
      ...s,
      deck: remainingDeck,
      deckRemaining: remainingDeck.length,
      dealerHand: {
        ...s.dealerHand,
        cards: [...s.dealerHand.cards, card],
      },
    };
  }

  const dealerScore = calculateScore(s.dealerHand.cards);
  s = {
    ...s,
    dealerHand: { ...s.dealerHand, score: dealerScore, isBust: isBust(dealerScore) },
  };

  return resolveRound(s);
}

export const BlackjackGame: GameModule<BlackjackState> = {
  id: "blackjack",

  createInitialState(players: PlayerInfo[], roomCode: string): BlackjackState {
    let deck = shuffle(createDeck());
    const playerHands: PlayerHand[] = [];

    for (const p of players) {
      const { card: c1, remainingDeck: d1 } = dealCard(deck);
      const { card: c2, remainingDeck: d2 } = dealCard(d1);
      deck = d2;
      const cards = [c1, c2];
      const score = calculateScore(cards);
      playerHands.push({
        playerId: p.userId,
        displayName: p.displayName,
        cards,
        score,
        isBust: false,
        isStanding: false,
        isDoubled: false,
      });
    }

    const { card: dc1, remainingDeck: dd1 } = dealCard(deck);
    const { card: dc2, remainingDeck: dd2 } = dealCard(dd1);
    deck = dd2;
    const dealerCards = [dc1, { ...dc2, faceDown: true }];

    const outcomes: Record<string, PlayerOutcome> = {};
    players.forEach((p) => (outcomes[p.userId] = "pending"));

    return {
      sessionId: "",
      roomCode,
      phase: "player_turn",
      activePlayerId: players[0].userId,
      playerHands,
      dealerHand: {
        cards: dealerCards,
        score: calculateScore(dealerCards),
        isBust: false,
        isRevealed: false,
      },
      deck,
      deckRemaining: deck.length,
      outcomes,
      roundNumber: 1,
    };
  },

  applyAction(state: BlackjackState, action: GameAction): BlackjackState {
    if (state.phase !== "player_turn") return state;
    if (state.activePlayerId !== action.playerId) return state;

    const handIndex = state.playerHands.findIndex((h) => h.playerId === action.playerId);
    if (handIndex === -1) return state;

    let updatedHands = [...state.playerHands];
    let deck = state.deck;

    if (action.type === "hit" || action.type === "double") {
      const { card, remainingDeck } = dealCard(deck);
      deck = remainingDeck;
      const newCards = [...updatedHands[handIndex].cards, card];
      const score = calculateScore(newCards);
      const bust = isBust(score);
      updatedHands = updatedHands.map((h, i) =>
        i === handIndex
          ? {
              ...h,
              cards: newCards,
              score,
              isBust: bust,
              isStanding: action.type === "double" ? true : h.isStanding,
              isDoubled: action.type === "double",
            }
          : h
      );
    }

    if (action.type === "stand" || action.type === "double") {
      updatedHands = updatedHands.map((h, i) =>
        i === handIndex ? { ...h, isStanding: true } : h
      );
    }

    let newState: BlackjackState = {
      ...state,
      playerHands: updatedHands,
      deck,
      deckRemaining: deck.length,
    };

    const allDone = updatedHands.every((h) => h.isStanding || h.isBust);
    if (allDone) {
      return runDealerTurn(newState);
    }

    newState = { ...newState, activePlayerId: nextActivePlayer(newState) };
    return newState;
  },
};

export type { RoundResult };
