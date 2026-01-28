import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prime Game",
  description: "Phaser 기반 소수 게임",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, background: "#0b1220", color: "#e5e7eb" }}>
        {children}
      </body>
    </html>
  );
}
