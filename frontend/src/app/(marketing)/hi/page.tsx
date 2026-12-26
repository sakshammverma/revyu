import type { Metadata } from "next";

import { HomePage } from "@/components/home/HomePage";
import { HOME } from "@/lib/i18n/home";
import { pageMetadata } from "@/lib/seo";

const base = pageMetadata({ path: "/hi", title: HOME.hi.metaTitle, description: HOME.hi.metaDescription });
export const metadata: Metadata = { ...base, alternates: { canonical: "/hi", languages: { "en-IN": "/", "hi-IN": "/hi" } } };

export default function HomeHindi() {
  return <HomePage lang="hi" />;
}
