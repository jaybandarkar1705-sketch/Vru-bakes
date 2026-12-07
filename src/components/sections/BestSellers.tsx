import { BEST_SELLERS } from "@/data/bakery-gallery";

export function BestSellers() {
  return (
    <section
      id="best-sellers"
      aria-labelledby="bestsellers-heading"
      className="border-t border-border bg-background py-20 text-foreground md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.26em] text-[#C58A52]">
            PATISSERIE FAVOURITES
          </p>
          <h2
            id="bestsellers-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            Best Sellers.
          </h2>
          <p className="mt-4 font-sans text-sm leading-relaxed text-muted-foreground sm:text-base">
            The creations guests return for week after week — baked warm,
            finished by hand, and shared around your favourite tables.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {BEST_SELLERS.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#2B1914]">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-[#1B100D]/80 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FFF4E8] backdrop-blur-sm">
                  {item.badge}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {item.note}
                  </p>
                </div>
                <div className="mt-5 border-t border-border pt-3.5">
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#3B211A] transition-colors hover:text-[#C58A52]"
                  >
                    <span>Request Creation</span>
                    <svg
                      aria-hidden="true"
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                    >
                      <path
                        d="M3 8H13M13 8L9 4M13 8L9 12"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
