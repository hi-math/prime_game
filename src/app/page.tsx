import ClientOnlyGame from "@/components/ClientOnlyGame";

export default function Page() {
  return (
    <main style={{ padding: 16 }}>
      <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
        소수 드래그 게임 (Prototype)
      </h1>
      <p style={{ marginBottom: 12, opacity: 0.8 }}>
        드래그로 선택 → 합이 소수면 제거
      </p>
      <ClientOnlyGame />
    </main>
  );
}
