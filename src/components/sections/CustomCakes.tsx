import { CUSTOM_CAKE_IMAGES } from "@/data/bakery-gallery";

const BESPOKE_PILLARS = [
  {
    title: "Bespoke Tier Architecture",
    copy: "Single-tier intimate gatherings to sculpted multi-tier wedding centerpieces.",
  },
  {
    title: "Hand-Finished Botanicals",
    copy: "Pressed chamomile, seasonal orchard berries, and satin buttercream textures.",
  },
  {
    title: "Tailored Tasting Notes",
    copy: "Consult directly on sponge textures, fillings, and celebration presentation.",
  },
];

export function CustomCakes() {
  return (
    <section
      id="custom-cakes"
      aria-labelledby="custom-cakes-heading"
      className="relative overflow-hidden bg-[#3B211A] py-20 text-[#FFF4E8] md:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-0 h-96 w-96 rounded-full bg-[#C58A52]/10 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:px-12">
        {/* Left editorial column */}
        <div className="lg:col-span-6">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.28em] text-[#C58A52]">
            CELEBRATION ATELIER
          </p>
          <h2
            id="custom-cakes-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#FFF4E8] sm:text-4xl lg:text-5xl"
          >
            Custom Cakes.
          </h2>
          <p className="mt-5 font-sans text-sm leading-relaxed text-[#E9D7C3]/90 sm:text-base">
            Every milestone deserves a centerpiece crafted exclusively for your
            table. From minimalist buttercream tiers to berry-crowned sponge
            creations, we design celebration cakes around your story.
          </p>

          <div className="mt-8 space-y-4">
            {BESPOKE_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl border border-[#C58A52]/25 bg-[#1B100D]/45 p-4"
              >
                <h3 className="font-serif text-lg font-semibold text-[#FFF4E8]">
                  {pillar.title}
                </h3>
                <p className="mt-1 font-sans text-xs leading-relaxed text-[#E9D7C3]/80 sm:text-sm">
                  {pillar.copy}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="inline-flex items-center rounded-full bg-[#C58A52] px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#1B100D] transition-colors hover:bg-[#FFF4E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A52]"
            >
              Plan Your Custom Cake
            </a>
            <a
              href="#signature-creations"
              className="inline-flex items-center rounded-full border border-[#E9D7C3]/35 px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF4E8] transition-colors hover:border-[#C58A52] hover:bg-[#1B100D]/40"
            >
              View Signature Wall
            </a>
          </div>
        </div>

        {/* Right visual collage */}
        <div className="grid grid-cols-12 gap-4 lg:col-span-6">
          <div className="col-span-7 overflow-hidden rounded-2xl border border-[#C58A52]/30 bg-[#1B100D] shadow-2xl">
            <img
              src={CUSTOM_CAKE_IMAGES.featured}
              alt="Three-tier buttercream celebration cake with fresh berries"
              loading="lazy"
              className="aspect-[3/4] h-full w-full object-cover"
            />
          </div>
          <div className="col-span-5 flex flex-col gap-4">
            <div className="flex-1 overflow-hidden rounded-2xl border border-[#C58A52]/30 bg-[#1B100D] shadow-xl">
              <img
                src={CUSTOM_CAKE_IMAGES.secondary}
                alt="Botanical cream sponge cake with strawberries and chamomile"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1 overflow-hidden rounded-2xl border border-[#C58A52]/30 bg-[#1B100D] shadow-xl">
              <img
                src={CUSTOM_CAKE_IMAGES.detail}
                alt="Handcrafted chocolate celebration cupcake on rustic oak"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
