import { useState } from "react";
import { PictureRailGallery } from "@/components/ui/picture-rail-gallery";
import { SIGNATURE_CREATIONS } from "@/data/bakery-gallery";

export function SignatureCreations() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [orderNoticeOpen, setOrderNoticeOpen] = useState(false);

  const selectedProduct =
    activeIndex !== null ? SIGNATURE_CREATIONS[activeIndex] : null;

  return (
    <div id="signature-creations" className="relative bg-background">
      {/* Subtle architectural divider between dark chocolate corridor and warm ivory exhibition wall */}
      <div
        aria-hidden="true"
        className="h-2 w-full bg-gradient-to-r from-[#3B211A] via-[#C58A52] to-[#3B211A]"
      />

      <PictureRailGallery
        items={SIGNATURE_CREATIONS}
        eyebrow="A LITTLE TASTE OF HAPPINESS"
        heading="Our Signature Creations."
        caption="Discover the little moments of happiness behind every cake, pastry, and handcrafted dessert — framed along our sunlit bakery exhibition wall."
        autoplay={true}
        interval={2600}
        active={activeIndex}
        onActiveChange={setActiveIndex}
        action={
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#best-sellers"
              className="inline-flex items-center rounded-full bg-[#3B211A] px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF4E8] shadow-sm transition-colors hover:bg-[#1B100D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              EXPLORE OUR MENU
            </a>

            <button
              type="button"
              onClick={() => setOrderNoticeOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full border border-[#3B211A]/30 bg-[#FFF4E8] px-5 py-3 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#3B211A] transition-colors hover:border-[#C58A52] hover:bg-[#E9D7C3]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>ORDER ON WHATSAPP</span>
            </button>
          </div>
        }
      />

      {/* Frontend demo inquiry preview banner for ORDER ON WHATSAPP */}
      {orderNoticeOpen && (
        <div className="mx-auto max-w-7xl px-6 pb-10 sm:px-8 lg:px-12">
          <div
            role="status"
            className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#C58A52]/40 bg-[#FFF4E8] p-5 text-[#1B100D] shadow-sm sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C58A52]">
                Order Inquiry Preview
              </p>
              <p className="mt-1 font-sans text-sm text-[#3B211A]">
                {selectedProduct
                  ? `Drafting a bakery order note for "${selectedProduct.title}". Use our Contact section below to share your celebration date and flavours.`
                  : "Pick any framed creation above or scroll to our Contact section to draft your custom bakery inquiry."}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <a
                href="#contact"
                onClick={() => setOrderNoticeOpen(false)}
                className="rounded-full bg-[#3B211A] px-4 py-2 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#FFF4E8] transition-colors hover:bg-[#1B100D]"
              >
                Go To Inquiry Form
              </a>
              <button
                type="button"
                onClick={() => setOrderNoticeOpen(false)}
                className="rounded-full border border-border bg-card px-3.5 py-2 font-sans text-xs font-medium text-foreground hover:bg-[#E9D7C3]/40"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
