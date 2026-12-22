import { Jost, Playfair_Display } from "next/font/google";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const fontVars = `${jost.variable} ${playfair.variable}`;
