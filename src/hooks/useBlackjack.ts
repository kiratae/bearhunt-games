"use client";
import { useCallback } from "react";
import { useSocket } from "./useSocket";

export function useBlackjack(code: string) {
  const socket = useSocket();

  const hit = useCallback(() => socket.emit("blackjack:hit", { code }), [socket, code]);
  const stand = useCallback(() => socket.emit("blackjack:stand", { code }), [socket, code]);
  const double_ = useCallback(() => socket.emit("blackjack:double", { code }), [socket, code]);

  return { hit, stand, double: double_ };
}
