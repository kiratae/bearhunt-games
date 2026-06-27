"use client";
import { useState } from "react";
import { BotswanaState, ANIMALS, ANIMAL_EMOJI, ANIMAL_COLORS } from "@/games/botswana/state";
import { useBotswana } from "@/hooks/useBotswana";
import AnimalPile from "./AnimalPile";
import PlayerHand from "./PlayerHand";
import FigurineCenter from "./FigurineCenter";
import ScoreBoard from "./ScoreBoard";

interface Props {
  state: BotswanaState;
  currentUserId: string;
  code: string;
  isHost: boolean;
  onReset: () => void;
}

export default function BotswanaTable({ state, currentUserId, code, isHost, onReset }: Props) {
  const { playCard, takeFigurine, nextRound } = useBotswana(code);
  const [showScores, setShowScores] = useState(false);

  const isMyTurn = state.currentPlayerId === currentUserId;
  const currentName = state.playerNames[state.currentPlayerId] ?? "Unknown";
  const myHand = state.hands[currentUserId] ?? [];
  const otherPlayers = state.playerOrder.filter((id) => id !== currentUserId);

  const bannerText = () => {
    if (!isMyTurn) return `Waiting for ${currentName}…`;
    if (state.turnPhase === "play_card") return "Your turn — play a card";
    return "Your turn — take a figurine";
  };

  const showScoreOverlay = state.phase === "round_end" || showScores;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">

      {/* Sticky header: turn banner + scores button */}
      <div className="sticky top-0 z-20 bg-gray-950/95 backdrop-blur border-b border-gray-800">
        <div className="max-w-5xl mx-auto px-4 py-2.5 md:px-6 flex items-center gap-3">
          <div
            className={`flex-1 text-center text-sm font-medium py-1.5 px-3 rounded-lg truncate ${
              isMyTurn ? "bg-indigo-700 text-white" : "bg-gray-800 text-gray-300"
            }`}
          >
            {bannerText()}
          </div>
          {state.totalRounds > 1 && (
            <span className="text-xs text-gray-500 shrink-0">
              R{state.currentRound}/{state.totalRounds}
            </span>
          )}
          <button
            onClick={() => setShowScores(true)}
            className="shrink-0 flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 active:bg-gray-600 px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white transition"
          >
            📊<span className="hidden sm:inline ml-1">Scores</span>
          </button>
          {isHost && (
            <button
              onClick={() => { if (confirm("Reset the game and return everyone to the waiting room?")) onReset(); }}
              className="shrink-0 bg-gray-800 hover:bg-red-900 active:bg-red-800 px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-red-400 transition"
              title="Reset game"
            >
              ↺
            </button>
          )}
        </div>
      </div>

      {/* Main game area */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-4 md:px-6 md:py-6 flex flex-col gap-5">

        {/* Animal piles — always full width, 5 columns */}
        <section>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Animal Piles</p>
          <div className="grid grid-cols-5 gap-2 md:gap-3">
            {ANIMALS.map((animal) => (
              <AnimalPile key={animal} animal={animal} pile={state.animalPiles[animal]} />
            ))}
          </div>
        </section>

        {/* Center pool + other players — stacked on mobile, side-by-side on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">

          {/* Center pool */}
          <section>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
              Center Pool
              {isMyTurn && state.turnPhase === "take_figurine" && (
                <span className="text-green-400 normal-case ml-1">— click to take one</span>
              )}
            </p>
            <FigurineCenter
              centerFigurines={state.centerFigurines}
              isMyTurn={isMyTurn}
              canTake={state.turnPhase === "take_figurine"}
              onTake={takeFigurine}
            />
          </section>

          {/* Other players */}
          {otherPlayers.length > 0 && (
            <section>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Other Players</p>
              <div className="flex flex-col gap-2">
                {otherPlayers.map((playerId) => {
                  const name = state.playerNames[playerId];
                  const isActive = state.currentPlayerId === playerId;
                  const cardCount = (state.hands[playerId] ?? []).length;
                  return (
                    <div
                      key={playerId}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border ${
                        isActive
                          ? "border-indigo-500 bg-indigo-900/20"
                          : "border-gray-700 bg-gray-800/30"
                      }`}
                    >
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />}
                      <span className="font-medium text-sm truncate max-w-28">{name}</span>
                      <span className="text-xs text-gray-500 shrink-0">{cardCount} cards</span>
                      <div className="flex gap-1.5 flex-wrap ml-auto">
                        {ANIMALS.map((animal) => {
                          const count = state.figurines[playerId]?.[animal] ?? 0;
                          if (count === 0) return null;
                          return (
                            <span
                              key={animal}
                              className={`text-xs px-1.5 py-0.5 rounded border ${ANIMAL_COLORS[animal].bgLight} ${ANIMAL_COLORS[animal].border}`}
                            >
                              {ANIMAL_EMOJI[animal]}×{count}
                            </span>
                          );
                        })}
                        {ANIMALS.every((a) => (state.figurines[playerId]?.[a] ?? 0) === 0) && (
                          <span className="text-xs text-gray-600">no figurines yet</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* My hand — full width */}
        <section>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Your Hand ({myHand.length} cards)
              {isMyTurn && state.turnPhase === "play_card" && (
                <span className="text-indigo-400 normal-case ml-1">— click a card to play</span>
              )}
            </p>
            <div className="flex gap-1.5 flex-wrap ml-auto">
              {ANIMALS.map((animal) => {
                const count = state.figurines[currentUserId]?.[animal] ?? 0;
                if (count === 0) return null;
                return (
                  <span
                    key={animal}
                    className={`text-sm px-2 py-0.5 rounded-md border ${ANIMAL_COLORS[animal].bgLight} ${ANIMAL_COLORS[animal].border}`}
                  >
                    {ANIMAL_EMOJI[animal]}×{count}
                  </span>
                );
              })}
            </div>
          </div>
          <PlayerHand
            cards={myHand}
            isMyTurn={isMyTurn}
            canPlay={state.turnPhase === "play_card"}
            onPlayCard={playCard}
          />
        </section>
      </div>

      {/* Score overlay — round end or mid-game preview */}
      {showScoreOverlay && (
        <ScoreBoard
          state={state}
          currentUserId={currentUserId}
          isHost={isHost}
          onNextRound={nextRound}
          onClose={state.phase === "playing" ? () => setShowScores(false) : undefined}
        />
      )}
    </div>
  );
}
