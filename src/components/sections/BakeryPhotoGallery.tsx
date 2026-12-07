import { PHOTO_GALLERY_ITEMS } from "@/data/bakery-gallery";

export function BakeryPhotoGallery() {
  return (
    <section
      id="gallery"
      aria-labelledby="photo-gallery-heading"
      className="border-t border-border bg-background py-20 text-foreground md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.26em] text-[#C58A52]">
              FROM THE PATISSERIE TABLE
            </p>
            <h2
              id="photo-gallery-heading"
              className="mt-3 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              Bakery Photography Gallery.
            </h2>
          </div>
          <p className="max-w-md font-sans text-sm text-muted-foreground">
            Close-up moments of flaky crusts, silky ganache pours, and sunlit
            celebration tiers captured inside our kitchen.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PHOTO_GALLERY_ITEMS.map((item) => (
            <figure
              key={item.id}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-card shadow-xs ${
                item.span ?? ""
              }`}
            >
              <div className="aspect-[16/10] h-full min-h-[240px] w-full overflow-hidden bg-[#261712]">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1B100D]/90 via-[#1B100D]/45 to-transparent p-5 text-[#FFF4E8]">
                <h3 className="font-serif text-xl font-medium">{item.title}</h3>
                <p className="mt-1 font-sans text-xs text-[#E9D7C3]/90">
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
