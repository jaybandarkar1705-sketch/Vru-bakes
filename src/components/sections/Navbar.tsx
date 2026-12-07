import { useState } from "react";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Signature Rail", href: "#signature-creations" },
  { label: "Specialities", href: "#specialities" },
  { label: "Best Sellers", href: "#best-sellers" },
  { label: "Custom Cakes", href: "#custom-cakes" },
  { label: "Our Story", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#C58A52]/20 bg-[#1B100D]/92 text-[#FFF4E8] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
        {/* Brand Monogram & Wordmark */}
        <a
          href="#top"
          className="group flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A52] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1B100D]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C58A52]/55 bg-[#3B211A] font-serif text-sm font-semibold tracking-wider text-[#FFF4E8] transition-colors group-hover:border-[#C58A52]">
            VB
          </span>
          <div className="leading-none">
            <span className="block font-serif text-lg font-semibold tracking-[0.14em] text-[#FFF4E8]">
              VRU BAKES
            </span>
            <span className="mt-0.5 block font-sans text-[9px] uppercase tracking-[0.26em] text-[#C58A52]">
              Artisan Patisserie
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-sans text-xs font-medium uppercase tracking-[0.15em] text-[#E9D7C3]/85 transition-colors hover:text-[#FFF4E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A52]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="hidden rounded-full border border-[#C58A52]/65 bg-[#C58A52]/15 px-4 py-2 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF4E8] transition-colors hover:bg-[#C58A52] hover:text-[#1B100D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A52] sm:inline-flex"
          >
            Order Inquiry
          </a>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C58A52]/35 text-[#FFF4E8] transition-colors hover:bg-[#3B211A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A52] lg:hidden"
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
            >
              {mobileOpen ? (
                <path
                  d="M6 6L18 18M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7H20M4 12H20M4 17H20"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#C58A52]/20 bg-[#1B100D] px-6 py-4 lg:hidden"
        >
          <ul className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-1 font-sans text-xs font-medium uppercase tracking-[0.18em] text-[#E9D7C3] hover:text-[#FFF4E8]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
