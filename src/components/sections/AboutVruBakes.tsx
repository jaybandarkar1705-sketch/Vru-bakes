export function AboutVruBakes() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-border bg-[#FFF4E8] py-20 text-foreground md:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-5">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.26em] text-[#C58A52]">
            OUR ARTISAN PHILOSOPHY
          </p>
          <h2
            id="about-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            About VRU BAKES.
          </h2>
          <p className="mt-4 font-serif text-lg italic text-[#3B211A]">
            Freshly Baked. Made With Love.
          </p>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <p className="font-sans text-base leading-relaxed text-[#3B211A]">
            Born from a passion for unhurried craft and warm hospitality, VRU
            BAKES brings together classical patisserie artistry and the comforting
            aroma of a neighbourhood artisan bakery.
          </p>
          <p className="font-sans text-sm leading-relaxed text-muted-foreground sm:text-base">
            Before dawn each morning, our bakers temper dark couverture
            chocolate, laminate butter pastry doughs, and whip small-batch
            creams so every slice and pastry arrives at your celebration with
            unforgettable warmth and care.
          </p>

          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
            {[
              { label: "Small-Batch Baking", value: "Daily Dawn Prep" },
              { label: "Patisserie Craft", value: "Hand-Finished" },
              { label: "Celebration Spirit", value: "Made With Love" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-card p-4 shadow-xs"
              >
                <p className="font-serif text-lg font-semibold text-foreground">
                  {stat.value}
                </p>
                <p className="mt-1 font-sans text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
