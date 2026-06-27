"use client";
import { BotswanaState, ANIMALS, ANIMAL_EMOJI } from "@/games/botswana/state";
import { getPileValue, computeScores, getWinners } from "@/games/botswana/engine";

interface Props {
  state: BotswanaState;
  currentUserId: string;
  isHost: boolean;
  onNextRound: () => void;
  onClose?: () => void; // present = mid-game preview mode
}

export default function ScoreBoard({ state, currentUserId, isHost, onNextRound, onClose }: Props) {
  const isMidGame = state.phase === "playing" && !!onClose;
  const isMultiRound = state.totalRounds > 1;
  const isFinalRound = state.currentRound >= state.totalRounds;

  // Scores for this round (or live estimate mid-game)
  const roundScores = isMidGame ? computeScores(state) : state.scores;

  // Cumulative = previous rounds + this round
  const grandTotal: Record<string, number> = {};
  for (const pid of state.playerOrder) {
    grandTotal[pid] = (state.cumulativeScores[pid] ?? 0) + (roundScores[pid] ?? 0);
  }

  const roundWinners = getWinners(roundScores);
  const overallWinners = (isFinalRound && !isMidGame) ? getWinners(grandTotal) : [];
  const isRoundWinner = roundWinners.includes(currentUserId);
  const isOverallWinner = overallWinners.includes(currentUserId);

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-start justify-center z-50 p-4 overflow-y-auto"
      onClick={isMidGame ? onClose : undefined}
    >
      <div
        className="bg-gray-900 rounded-2xl p-5 md:p-6 max-w-lg w-full shadow-2xl my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-xl md:text-2xl font-bold text-white">
            {isMidGame
              ? "Current Standings"
              : isFinalRound
              ? "Game Over"
              : `Round ${state.currentRound} Complete`}
          </h2>
          {isMidGame && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-white text-xl leading-none ml-4 mt-0.5 transition"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sub-heading */}
        {isMultiRound && (
          <p className="text-xs text-gray-500 mb-1">
            Round {state.currentRound} of {state.totalRounds}
          </p>
        )}
        {!isMidGame && (
          <p className="text-sm text-gray-400 mb-4">
            {isFinalRound
              ? isOverallWinner
                ? "🎉 You win the game!"
                : `Overall winner: ${overallWinners.map((id) => state.playerNames[id]).join(", ")}`
              : isRoundWinner
              ? "🎉 You won this round!"
              : `Round winner: ${roundWinners.map((id) => state.playerNames[id]).join(", ")}`}
          </p>
        )}
        {isMidGame && <div className="mb-3" />}

        {/* Animal top-card values */}
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Animal Values</p>
        <div className="flex gap-2 justify-center flex-wrap mb-5">
          {ANIMALS.map((animal) => {
            const value = getPileValue(state.animalPiles[animal]);
            const pileLen = state.animalPiles[animal].length;
            return (
              <div
                key={animal}
                className="flex flex-col items-center bg-gray-800 rounded-lg px-3 py-2 gap-1 min-w-14"
              >
                <span className="text-xl">{ANIMAL_EMOJI[animal]}</span>
                <span className={`text-sm font-bold ${value === 0 ? "text-red-400" : "text-white"}`}>
                  {value}
                </span>
                <span className="text-xs text-gray-600">{pileLen}/6</span>
              </div>
            );
          })}
        </div>

        {/* Score table */}
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
          {isMidGame ? "Estimated Scores" : isMultiRound ? `Round ${state.currentRound} Scores` : "Scores"}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm mb-4">
            <thead>
              <tr className="text-gray-500 text-xs uppercase">
                <th className="text-left py-1 pr-2">Player</th>
                {ANIMALS.map((a) => (
                  <th key={a} className="text-center py-1 px-1">{ANIMAL_EMOJI[a]}</th>
                ))}
                <th className="text-right py-1 pl-2">Score</th>
              </tr>
            </thead>
            <tbody>
              {state.playerOrder.map((playerId) => {
                const score = roundScores[playerId] ?? 0;
                const isMe = playerId === currentUserId;
                const won = !isMidGame && roundWinners.includes(playerId);
                return (
                  <tr
                    key={playerId}
                    className={`border-t border-gray-700 ${won ? "text-yellow-300" : "text-white"}`}
                  >
                    <td className="py-2 pr-2 font-medium text-sm">
                      <span className="truncate block max-w-24">
                        {state.playerNames[playerId]}
                        {isMe ? " (you)" : ""}
                      </span>
                      {won && <span className="text-xs">👑</span>}
                    </td>
                    {ANIMALS.map((animal) => {
                      const count = state.figurines[playerId]?.[animal] ?? 0;
                      const value = getPileValue(state.animalPiles[animal]);
                      const sub = count * value;
                      return (
                        <td key={animal} className="text-center py-2 px-1 text-gray-300">
                          {count > 0 ? (
                            <span title={`${count} × ${value} = ${sub}`}>{count}</span>
                          ) : (
                            <span className="text-gray-600">–</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="text-right py-2 pl-2 font-bold">{score}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Cumulative total (multi-round, end-of-round only) */}
        {isMultiRound && !isMidGame && (
          <>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Running Total</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm mb-5">
                <thead>
                  <tr className="text-gray-500 text-xs uppercase">
                    <th className="text-left py-1 pr-2">Player</th>
                    {state.currentRound > 1 && (
                      <th className="text-center py-1 px-1">Prev</th>
                    )}
                    <th className="text-center py-1 px-1">R{state.currentRound}</th>
                    <th className="text-right py-1 pl-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {state.playerOrder.map((playerId) => {
                    const isMe = playerId === currentUserId;
                    const prevCum = state.cumulativeScores[playerId] ?? 0;
                    const thisRound = roundScores[playerId] ?? 0;
                    const total = grandTotal[playerId];
                    const isOverallWin = isFinalRound && overallWinners.includes(playerId);
                    return (
                      <tr
                        key={playerId}
                        className={`border-t border-gray-700 ${isOverallWin ? "text-yellow-300" : "text-white"}`}
                      >
                        <td className="py-2 pr-2 font-medium text-sm">
                          <span className="truncate block max-w-24">
                            {state.playerNames[playerId]}
                            {isMe ? " (you)" : ""}
                          </span>
                          {isOverallWin && <span className="text-xs">👑</span>}
                        </td>
                        {state.currentRound > 1 && (
                          <td className="text-center py-2 px-1 text-gray-400">{prevCum}</td>
                        )}
                        <td className="text-center py-2 px-1 text-indigo-300 font-semibold">
                          +{thisRound}
                        </td>
                        <td className="text-right py-2 pl-2 font-bold">{total}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Cumulative total mid-game (multi-round) */}
        {isMultiRound && isMidGame && state.currentRound > 1 && (
          <p className="text-xs text-gray-500 text-center mb-4">
            Previous rounds total included above · Round {state.currentRound} in progress
          </p>
        )}

        {/* Action buttons */}
        <div className="flex gap-3 justify-center">
          {isMidGame && (
            <button
              onClick={onClose}
              className="bg-gray-700 hover:bg-gray-600 text-white font-semibold px-6 py-2 rounded-lg transition"
            >
              Back to Game
            </button>
          )}
          {!isMidGame && !isFinalRound && (
            isHost ? (
              <button
                onClick={onNextRound}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg transition"
              >
                Next Round →
              </button>
            ) : (
              <p className="text-gray-500 text-sm">Waiting for host to start next round…</p>
            )
          )}
          {!isMidGame && isFinalRound && (
            <a
              href="/lobby"
              className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2 rounded-lg transition"
            >
              Back to Lobby
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
