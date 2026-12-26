import Link from "next/link";

export default function ShopNotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-display text-3xl text-ink">This shop page is not available</h1>
      <p className="text-text-2">The owner may have switched it off, or the link may be wrong.</p>
      <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-accent-hover underline underline-offset-2">Go to Revyu</Link>
    </main>
  );
}
