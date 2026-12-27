import type { Metadata } from "next";
import { Cinzel, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const cinzel = Cinzel({ subsets: ["latin"], display: "swap", variable: "--font-cinzel", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Crônicas de Erberus | Fichas",
  description: "Gerenciador privado de fichas do Sistema das Crônicas.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} ${cinzel.variable}`}>{children}</body>
    </html>
  );
}
