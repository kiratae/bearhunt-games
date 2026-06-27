import { GameModule, GameAction, PlayerInfo } from "@/games/types";
import { Animal, ANIMALS, BotswanaCard, BotswanaState } from "./state";
import {
  createDeck,
  shuffleDeck,
  dealToPlayers,
  computeScores,
  advancePlayer,
  hasCenterFigurines,
} from "./engine";

function emptyAnimalRecord<T>(fill: () => T): Record<Animal, T> {
  return Object.fromEntries(ANIMALS.map((a) => [a, fill()])) as Record<Animal, T>;
}

export const BotswanaGame: GameModule<BotswanaState> = {
  id: "botswana",

  createInitialState(
    players: PlayerInfo[],
    roomCode: string,
    config?: Record<string, unknown>
  ): BotswanaState {
    const totalRounds = typeof config?.rounds === "number" && config.rounds >= 1
      ? Math.min(config.rounds, 20)
      : 1;

    const deck = shuffleDeck(createDeck());
    const dealt = dealToPlayers(deck, players.length);

    const hands: Record<string, BotswanaCard[]> = {};
    const playerNames: Record<string, string> = {};
    const figurines: Record<string, Record<Animal, number>> = {};
    const cumulativeScores: Record<string, number> = {};

    players.forEach((p, i) => {
      hands[p.userId] = dealt[i];
      playerNames[p.userId] = p.displayName;
      figurines[p.userId] = emptyAnimalRecord(() => 0);
      cumulativeScores[p.userId] = 0;
    });

    return {
      sessionId: "",
      roomCode,
      phase: "playing",
      currentPlayerId: players[0].userId,
      playerOrder: players.map((p) => p.userId),
      playerNames,
      hands,
      animalPiles: emptyAnimalRecord<BotswanaCard[]>(() => []),
      figurines,
      centerFigurines: emptyAnimalRecord(() => 5),
      scores: {},
      cumulativeScores,
      currentRound: 1,
      totalRounds,
      turnPhase: "play_card",
      pendingGameEnd: false,
    };
  },

  applyAction(state: BotswanaState, action: GameAction): BotswanaState {
    if (state.phase !== "playing") return state;
    if (action.playerId !== state.currentPlayerId) return state;

    if (action.type === "play_card") {
      if (state.turnPhase !== "play_card") return state;
      const { cardIndex } = action.payload as { cardIndex: number };
      const hand = [...(state.hands[action.playerId] ?? [])];
      if (cardIndex < 0 || cardIndex >= hand.length) return state;

      const [card] = hand.splice(cardIndex, 1);
      const newPiles: Record<Animal, BotswanaCard[]> = {
        ...state.animalPiles,
        [card.animal]: [...state.animalPiles[card.animal], card],
      };

      const newState: BotswanaState = {
        ...state,
        hands: { ...state.hands, [action.playerId]: hand },
        animalPiles: newPiles,
      };

      const pileComplete = ANIMALS.some((a) => newState.animalPiles[a].length === 6);
      const centerHasFigurines = hasCenterFigurines(newState.centerFigurines);

      if (pileComplete) {
        if (centerHasFigurines) {
          return { ...newState, turnPhase: "take_figurine", pendingGameEnd: true };
        }
        const scores = computeScores(newState);
        return { ...newState, phase: "round_end", scores };
      }

      if (!centerHasFigurines) {
        return advancePlayer(newState);
      }

      return { ...newState, turnPhase: "take_figurine" };
    }

    if (action.type === "take_figurine") {
      if (state.turnPhase !== "take_figurine") return state;
      const { animal } = action.payload as { animal: Animal };
      if ((state.centerFigurines[animal] ?? 0) <= 0) return state;

      const newState: BotswanaState = {
        ...state,
        centerFigurines: {
          ...state.centerFigurines,
          [animal]: state.centerFigurines[animal] - 1,
        },
        figurines: {
          ...state.figurines,
          [action.playerId]: {
            ...state.figurines[action.playerId],
            [animal]: (state.figurines[action.playerId][animal] ?? 0) + 1,
          },
        },
      };

      if (state.pendingGameEnd) {
        const scores = computeScores(newState);
        return { ...newState, phase: "round_end", scores, pendingGameEnd: false };
      }

      return advancePlayer(newState);
    }

    return state;
  },
};

export function startNextRound(state: BotswanaState): BotswanaState {
  const deck = shuffleDeck(createDeck());
  const dealt = dealToPlayers(deck, state.playerOrder.length);

  const hands: Record<string, BotswanaCard[]> = {};
  const figurines: Record<string, Record<Animal, number>> = {};
  const newCumulativeScores: Record<string, number> = {};

  state.playerOrder.forEach((pid, i) => {
    hands[pid] = dealt[i];
    figurines[pid] = emptyAnimalRecord(() => 0);
    newCumulativeScores[pid] = (state.cumulativeScores[pid] ?? 0) + (state.scores[pid] ?? 0);
  });

  return {
    ...state,
    phase: "playing",
    currentRound: state.currentRound + 1,
    cumulativeScores: newCumulativeScores,
    hands,
    animalPiles: emptyAnimalRecord<BotswanaCard[]>(() => []),
    figurines,
    centerFigurines: emptyAnimalRecord(() => 5),
    scores: {},
    turnPhase: "play_card",
    pendingGameEnd: false,
    currentPlayerId: state.playerOrder[state.currentRound % state.playerOrder.length],
  };
}

export type { BotswanaResult } from "./state";
