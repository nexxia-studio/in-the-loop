import type { Metadata } from "next";
import { instrumentSans, poppins } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "In the Loop",
  // Outil fermé : rien ne doit être indexé.
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      className={`${poppins.variable} ${instrumentSans.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
