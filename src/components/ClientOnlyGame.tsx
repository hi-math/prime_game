"use client";

import dynamic from "next/dynamic";

const PrimeGame = dynamic(() => import("./PrimeGame").then((m) => m.default), {
  ssr: false,
});

export default function ClientOnlyGame() {
  return <PrimeGame />;
}
