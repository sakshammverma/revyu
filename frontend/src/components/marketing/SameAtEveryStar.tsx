const STAR = "M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z";

/** The one promise that keeps a listing safe, shown as the plain table it is (CR-3). */
export function SameAtEveryStar() {
  return (
    <section aria-labelledby="same-title" className="bg-sheet">
      <div className="mx-auto max-w-[960px] px-5 py-16 sm:px-10 sm:py-24">
        <h2 id="same-title" className="heading-h2">One star or five, the same two choices.</h2>
        <table className="mt-8 w-full border-collapse text-left text-lg">
          <thead>
            <tr className="border-b-2 border-ink align-bottom text-base text-text-2">
              <th scope="col" className="py-3 pr-2 font-semibold">Customer taps</th>
              <th scope="col" className="px-2 py-3 font-semibold">Post on Google</th>
              <th scope="col" className="py-3 pl-2 font-semibold">Tell you privately</th>
            </tr>
          </thead>
          <tbody>
            {[5, 4, 3, 2, 1].map((n) => (
              <tr key={n} className="border-b border-line">
                <th scope="row" className="py-4 pr-2">
                  <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
                  <span aria-hidden className="flex">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <svg key={i} viewBox="0 0 20 20" className={`h-5 w-5 sm:h-7 sm:w-7 ${i <= n ? "text-star" : "text-line"}`} fill="currentColor"><path d={STAR} /></svg>
                    ))}
                  </span>
                </th>
                {["google", "private"].map((k) => (
                  <td key={k} className="px-2 py-4 font-semibold text-accent-hover">Always shown</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
