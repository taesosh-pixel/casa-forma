import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Casa & Forma | Móveis e Decoração",
  description: "Móveis com personalidade para transformar seus ambientes.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}