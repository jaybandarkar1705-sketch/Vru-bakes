export function Footer() {
  return (
    <footer className="border-t border-[#C58A52]/20 bg-[#1B100D] py-14 text-[#E9D7C3]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 sm:px-8 md:flex-row md:items-center lg:px-12">
        <div>
          <p className="font-serif text-2xl font-semibold tracking-[0.14em] text-[#FFF4E8]">
            VRU BAKES
          </p>
          <p className="mt-1 font-serif text-sm italic text-[#C58A52]">
            Freshly Baked. Made With Love.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-6">
          <a
            href="#signature-creations"
            className="font-sans text-xs uppercase tracking-[0.16em] text-[#E9D7C3]/80 transition-colors hover:text-[#FFF4E8]"
          >
            Signature Rail
          </a>
          <a
            href="#specialities"
            className="font-sans text-xs uppercase tracking-[0.16em] text-[#E9D7C3]/80 transition-colors hover:text-[#FFF4E8]"
          >
            Specialities
          </a>
          <a
            href="#best-sellers"
            className="font-sans text-xs uppercase tracking-[0.16em] text-[#E9D7C3]/80 transition-colors hover:text-[#FFF4E8]"
          >
            Best Sellers
          </a>
          <a
            href="#custom-cakes"
            className="font-sans text-xs uppercase tracking-[0.16em] text-[#E9D7C3]/80 transition-colors hover:text-[#FFF4E8]"
          >
            Custom Cakes
          </a>
          <a
            href="#contact"
            className="font-sans text-xs uppercase tracking-[0.16em] text-[#E9D7C3]/80 transition-colors hover:text-[#FFF4E8]"
          >
            Contact
          </a>
        </nav>

        <p className="font-sans text-xs text-[#E9D7C3]/65">
          © 2026 VRU BAKES. Artisan Patisserie Exhibition Demo.
        </p>
      </div>
    </footer>
  );
}
