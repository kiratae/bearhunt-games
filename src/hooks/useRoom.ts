"use client";
import { useEffect, useState, useCallback } from "react";
import { useSocket } from "./useSocket";
import { RoomInfo, PlayerInfo } from "@/types/socket";

export interface RoomState {
  room: RoomInfo | null;
  players: PlayerInfo[];
  gameState: unknown;
  sessionId: string | null;
  error: string | null;
}

export function useRoom(code: string) {
  const socket = useSocket();
  const [state, setState] = useState<RoomState>({
    room: null,
    players: [],
    gameState: null,
    sessionId: null,
    error: null,
  });

  useEffect(() => {
    const joinRoom = () => socket.emit("room:join", { code });
    joinRoom();
    socket.on("connect", joinRoom);

    socket.on("room:joined", ({ room, players }) => {
      setState((s) => ({ ...s, room, players, error: null }));
    });

    socket.on("room:updated", ({ players, status }) => {
      setState((s) => ({
        ...s,
        players,
        room: s.room ? { ...s.room, status } : null,
      }));
    });

    socket.on("room:started", ({ sessionId, gameState }) => {
      setState((s) => ({
        ...s,
        sessionId,
        gameState,
        room: s.room ? { ...s.room, status: "ACTIVE" } : null,
      }));
    });

    socket.on("room:error", ({ message }) => {
      setState((s) => ({ ...s, error: message }));
    });

    socket.on("blackjack:state", (gameState) => {
      setState((s) => ({ ...s, gameState }));
    });

    socket.on("blackjack:round_end", ({ finalState }) => {
      setState((s) => ({ ...s, gameState: finalState }));
    });

    socket.on("botswana:state", (gameState) => {
      setState((s) => ({ ...s, gameState }));
    });

    socket.on("botswana:round_end", ({ finalState }) => {
      setState((s) => ({ ...s, gameState: finalState }));
    });

    socket.on("room:reset", () => {
      setState((s) => ({
        ...s,
        gameState: null,
        sessionId: null,
        room: s.room ? { ...s.room, status: "WAITING" } : null,
      }));
    });

    return () => {
      socket.off("connect", joinRoom);
      socket.emit("room:leave", { code });
      socket.off("room:joined");
      socket.off("room:updated");
      socket.off("room:started");
      socket.off("room:reset");
      socket.off("room:error");
      socket.off("blackjack:state");
      socket.off("blackjack:round_end");
      socket.off("botswana:state");
      socket.off("botswana:round_end");
    };
  }, [socket, code]);

  const startGame = useCallback((config?: Record<string, unknown>) => {
    socket.emit("room:start", { code, ...(config ? { config } : {}) });
  }, [socket, code]);

  const resetGame = useCallback(() => {
    socket.emit("room:reset", { code });
  }, [socket, code]);

  return { ...state, startGame, resetGame };
}
