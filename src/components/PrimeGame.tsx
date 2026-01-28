"use client";

import { useEffect, useRef } from "react";
import { createPrimeGame } from "./phaser/game";

export default function PrimeGame() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<ReturnType<typeof createPrimeGame> | null>(null);

  useEffect(() => {
    if (!hostRef.current) return;

    // 이미 생성되어 있으면 방지
    if (gameRef.current) return;

    gameRef.current = createPrimeGame(hostRef.current);

    return () => {
      // Next dev / 라우팅에서 누수 방지
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return (
    <div
      ref={hostRef}
      style={{
        width: 820,
        maxWidth: "100%",
        aspectRatio: "820 / 520",
        border: "1px solid rgba(0,0,0,0.12)",
        borderRadius: 12,
        overflow: "hidden",
        background: "#0b1220",
      }}
    />
  );
}
