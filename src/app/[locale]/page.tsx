import type { Metadata } from "next";
import { loadShirts } from "@/lib/shirts";
import { languageLinks } from "@/lib/seo";
import { Shop } from "@/components/Shop";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { alternates: languageLinks((await params).locale, "") };
}

export default async function Home() {
  return <Shop jerseys={await loadShirts("AVAILABLE")} />;
}
