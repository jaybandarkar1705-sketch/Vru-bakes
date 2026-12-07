import { CORRIDOR_CARDS } from "@/data/bakery-gallery";
import { Navbar } from "@/components/sections/Navbar";
import { EndlessCorridorHero } from "@/components/sections/EndlessCorridorHero";
import { SignatureCreations } from "@/components/sections/SignatureCreations";
import { OurSpecialities } from "@/components/sections/OurSpecialities";
import { BestSellers } from "@/components/sections/BestSellers";
import { CustomCakes } from "@/components/sections/CustomCakes";
import { AboutVruBakes } from "@/components/sections/AboutVruBakes";
import { BakeryPhotoGallery } from "@/components/sections/BakeryPhotoGallery";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/sections/Footer";

export function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 1. Navigation Bar */}
      <Navbar />

      <main>
        {/* 2. Endless 3D Bakery Corridor Hero (GSAP) */}
        <EndlessCorridorHero cards={CORRIDOR_CARDS} />

        {/* 3. Picture Rail Gallery — Our Signature Creations (Independent Physics Engine) */}
        <SignatureCreations />

        {/* 4. Our Specialities */}
        <OurSpecialities />

        {/* 5. Best Sellers */}
        <BestSellers />

        {/* 6. Custom Cakes */}
        <CustomCakes />

        {/* 7. About VRU BAKES */}
        <AboutVruBakes />

        {/* 8. Bakery Photography Gallery */}
        <BakeryPhotoGallery />

        {/* 9. Contact Section */}
        <ContactSection />
      </main>

      {/* 10. Footer */}
      <Footer />
    </div>
  );
}

export default App;
