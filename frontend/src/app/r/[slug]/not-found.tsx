import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { hubStrings } from "@/lib/flow/hubStrings";
import { requestFlowLanguage } from "@/lib/flow/requestLang";

// SRS-1.4: a mistyped or retired code lands on a branded page, never a bare 404.
export default async function FlowNotFound() {
  // No outlet here: the customer's saved choice, else the phone's language.
  const { lang } = await requestFlowLanguage();
  const t = hubStrings(lang);
  return (
    <div lang={lang} className="min-h-screen bg-bg flex items-start sm:items-center justify-center px-3 pt-8">
      <div className="v2-sheet border border-line w-full max-w-md p-8 text-center">
        <Logo className="text-lg text-ink" markClassName="w-6 h-6" />
        <h1 className="font-display text-2xl text-ink mt-4">{t.notFoundTitle}</h1>
        <p className="text-sm text-text-2 mt-2">
          {t.notFoundBody}
        </p>
        <Link href="/" className="btn-primary mt-5 min-h-[48px] w-full">
          {t.visitRevyu}
        </Link>
      </div>
    </div>
  );
}
