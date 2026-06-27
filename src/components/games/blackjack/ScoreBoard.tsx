import { PlayerHand, PlayerOutcome } from "@/games/blackjack/state";

const OUTCOME_LABEL: Record<PlayerOutcome, { label: string; color: string }> = {
  win: { label: "WIN", color: "text-green-400" },
  lose: { label: "LOSE", color: "text-red-400" },
  push: { label: "PUSH", color: "text-yellow-400" },
  blackjack: { label: "BLACKJACK!", color: "text-indigo-400" },
  pending: { label: "", color: "" },
};

interface Props {
  playerHands: PlayerHand[];
  outcomes: Record<string, PlayerOutcome>;
}

export default function ScoreBoard({ playerHands, outcomes }: Props) {
  return (
    <div className="flex gap-6 justify-center flex-wrap">
      {playerHands.map((hand) => {
        const outcome = outcomes[hand.playerId];
        const { label, color } = OUTCOME_LABEL[outcome] ?? { label: "", color: "" };
        return (
          <div key={hand.playerId} className="text-center">
            <p className="text-gray-400 text-sm">{hand.displayName}</p>
            {label && <p className={`text-xl font-bold mt-1 ${color}`}>{label}</p>}
          </div>
        );
      })}
    </div>
  );
}
