import { SPECIALITIES } from "@/data/bakery-gallery";

export function OurSpecialities() {
  return (
    <section
      id="specialities"
      aria-labelledby="specialities-heading"
      className="border-t border-border bg-[#FFF4E8] py-20 text-foreground md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.26em] text-[#C58A52]">
              CRAFTED EVERY MORNING
            </p>
            <h2
              id="specialities-heading"
              className="mt-3 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              Our Specialities.
            </h2>
          </div>
          <p className="max-w-md font-sans text-sm leading-relaxed text-muted-foreground">
            Each bake balances old-world patisserie technique with warm,
            welcoming flavours prepared fresh in small batches.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {SPECIALITIES.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E9D7C3]">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C58A52]">
                  {item.category}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
