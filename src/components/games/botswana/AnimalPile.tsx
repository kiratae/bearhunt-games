import { Animal, BotswanaCard, ANIMAL_EMOJI, ANIMAL_NAME, ANIMAL_COLORS } from "@/games/botswana/state";

interface Props {
  animal: Animal;
  pile: BotswanaCard[];
}

export default function AnimalPile({ animal, pile }: Props) {
  const isComplete = pile.length === 6;

  return (
    <div
      className={`flex flex-col items-center gap-1 p-2 md:p-3 rounded-xl border ${
        isComplete
          ? "border-yellow-500 bg-yellow-900/30"
          : `${ANIMAL_COLORS[animal].border} ${ANIMAL_COLORS[animal].bgLight}`
      }`}
    >
      <span className="text-2xl md:text-3xl">{ANIMAL_EMOJI[animal]}</span>
      <span className="text-xs text-gray-400 font-medium leading-tight text-center hidden sm:block">
        {ANIMAL_NAME[animal]}
      </span>

      {/* Card stack — slot 0 = bottom card, slot 5 = top card */}
      <div className="flex flex-col gap-0.5 items-center mt-1">
        {Array.from({ length: 6 }).map((_, i) => {
          const card = pile[i];
          const isTop = card !== undefined && i === pile.length - 1;

          if (!card) {
            return (
              <div
                key={i}
                className="w-7 h-5 md:w-8 md:h-6 rounded border border-dashed border-gray-700/40"
              />
            );
          }

          return (
            <div
              key={i}
              className={`w-7 h-5 md:w-8 md:h-6 rounded flex items-center justify-center text-xs font-bold ${
                isTop
                  ? card.value === 0
                    ? "bg-red-700 text-red-100 ring-1 ring-red-400"
                    : `${ANIMAL_COLORS[animal].bg} ${ANIMAL_COLORS[animal].text} ring-1 ${ANIMAL_COLORS[animal].ring}`
                  : "bg-gray-600 text-gray-300"
              }`}
            >
              {card.value}
            </div>
          );
        })}
      </div>

      <span className="text-xs text-gray-500 mt-0.5">{pile.length}/6</span>
    </div>
  );
}
