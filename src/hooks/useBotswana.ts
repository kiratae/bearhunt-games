"use client";
import { useCallback } from "react";
import { useSocket } from "./useSocket";
import { Animal } from "@/games/botswana/state";

export function useBotswana(code: string) {
  const socket = useSocket();

  const playCard = useCallback(
    (cardIndex: number) => socket.emit("botswana:play_card", { code, cardIndex }),
    [socket, code]
  );

  const takeFigurine = useCallback(
    (animal: Animal) => socket.emit("botswana:take_figurine", { code, animal }),
    [socket, code]
  );

  const nextRound = useCallback(
    () => socket.emit("botswana:next_round", { code }),
    [socket, code]
  );

  return { playCard, takeFigurine, nextRound };
}
