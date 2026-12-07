import { PictureRailGallery } from "@/components/ui/picture-rail-gallery";
import { SIGNATURE_CREATIONS } from "@/data/bakery-gallery";

export interface PictureRailGalleryDemoProps {
  onExploreMenu?: () => void;
}

export function PictureRailGalleryDemo({
  onExploreMenu,
}: PictureRailGalleryDemoProps) {
  return (
    <PictureRailGallery
      items={SIGNATURE_CREATIONS}
      eyebrow="A LITTLE TASTE OF HAPPINESS"
      heading="Our Signature Creations."
      caption="From handcrafted celebration cakes to irresistible pastries, discover the creations made to bring a little sweetness to every moment."
      autoplay={true}
      interval={2600}
      action={
        <a
          href="#best-sellers"
          onClick={onExploreMenu}
          className="inline-flex items-center gap-2 rounded-full bg-[#3B211A] px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF4E8] shadow-sm transition-colors hover:bg-[#C58A52] hover:text-[#1B100D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>Explore Our Menu</span>
        </a>
      }
    />
  );
}
