import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "In the Loop",
  // Outil fermé : rien ne doit être indexé.
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
