import "./globals.css"; // <-- INI KABEL UTAMANYA!
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gol D Lyric",
  description: "Mesin pencari lirik lagu Indonesia gratis",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-[#111827] text-white overflow-hidden">
        {children}
      </body>
    </html>
  );
}