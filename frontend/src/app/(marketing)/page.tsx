import type { Metadata } from "next";

import { HomePage } from "@/components/home/HomePage";
import { HOME } from "@/lib/i18n/home";
import { pageMetadata } from "@/lib/seo";

const base = pageMetadata({ path: "/", title: HOME.en.metaTitle, description: HOME.en.metaDescription });
export const metadata: Metadata = { ...base, alternates: { canonical: "/", languages: { "en-IN": "/", "hi-IN": "/hi" } } };

export default function Home() {
  return <HomePage lang="en" />;
}
