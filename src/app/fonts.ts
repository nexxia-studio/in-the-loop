import { Instrument_Sans, Poppins } from "next/font/google";

// next/font télécharge les polices au build et les sert depuis l'app.
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "900"],
  variable: "--font-poppins",
});

// Police variable : 400, 600 (boutons) et 650 (étiquettes) sans liste de graisses.
export const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});
