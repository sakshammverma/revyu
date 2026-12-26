/**
 * "See your shop the way a stranger does." A plain GET form to the free Google check, which
 * reads ?q= and runs the search, so it works before (and without) JavaScript.
 */
export function ShopCheck({
  className = "",
  placeholder = "Your shop’s name and area",
  button = "Check free",
}: {
  className?: string;
  placeholder?: string;
  button?: string;
}) {
  return (
    <form
      action="/gap-report"
      method="get"
      className={`flex w-full max-w-[560px] items-center gap-1 rounded-2xl border-2 border-accent bg-white p-1.5 focus-within:ring-4 focus-within:ring-accent/20 ${className}`}
    >
      <input
        type="search"
        name="q"
        required
        minLength={3}
        maxLength={120}
        autoComplete="organization"
        aria-label={placeholder}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent px-3 py-3 text-base text-ink placeholder:text-text-muted focus:outline-none sm:px-4"
      />
      <button type="submit" className="btn-primary min-h-[52px] shrink-0 px-5">{button}</button>
    </form>
  );
}
