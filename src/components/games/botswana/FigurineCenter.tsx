import { Animal, ANIMALS, ANIMAL_EMOJI, ANIMAL_NAME, ANIMAL_COLORS } from "@/games/botswana/state";

interface Props {
  centerFigurines: Record<Animal, number>;
  isMyTurn: boolean;
  canTake: boolean; // turnPhase === 'take_figurine'
  onTake: (animal: Animal) => void;
}

export default function FigurineCenter({ centerFigurines, isMyTurn, canTake, onTake }: Props) {
  const clickable = isMyTurn && canTake;

  return (
    <div className="flex gap-2 md:gap-3 justify-center flex-wrap">
      {ANIMALS.map((animal) => {
        const count = centerFigurines[animal];
        const available = count > 0;
        const active = clickable && available;

        return (
          <button
            key={animal}
            onClick={() => active && onTake(animal)}
            disabled={!active}
            className={`flex flex-col items-center gap-1 px-3 py-2.5 md:px-4 md:py-3 rounded-xl border transition-all ${
              active
                ? `${ANIMAL_COLORS[animal].border} ${ANIMAL_COLORS[animal].bgLight} hover:brightness-125 cursor-pointer hover:scale-105 active:scale-95`
                : available
                ? `${ANIMAL_COLORS[animal].border} bg-gray-800/30 cursor-default`
                : "border-gray-700 bg-gray-900/30 opacity-40 cursor-default"
            }`}
          >
            <span className="text-2xl md:text-3xl">{ANIMAL_EMOJI[animal]}</span>
            <span className="text-xs text-gray-400 hidden sm:block">{ANIMAL_NAME[animal]}</span>
            <span className={`text-sm font-bold ${available ? "text-white" : "text-gray-600"}`}>
              ×{count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
