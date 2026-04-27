import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Astrooo — Team Icebreaker",
  description: "Guess your teammates' star signs. The cosmic team icebreaker.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0a0612] text-[#e8e0f0]">
        {children}
      </body>
    </html>
  );
}
