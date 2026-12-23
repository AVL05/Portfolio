import { Special_Gothic, Special_Gothic_Expanded_One } from "next/font/google";

const text = Special_Gothic({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

const display = Special_Gothic_Expanded_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

export const fontVariables = `${text.variable} ${display.variable}`;
