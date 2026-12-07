import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export interface CorridorCard {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}

interface EndlessCorridorHeroProps {
  cards: CorridorCard[];
}

const CORRIDOR_DEPTH = 2600;
const FRONT_CLIP_Z = 340;

export function EndlessCorridorHero({ cards }: EndlessCorridorHeroProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const archRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [paused, setPaused] = useState(false);

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || cards.length === 0) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const tileCount = cards.length;
      const archCount = 6;
      const progress = { zOffset: 0 };

      const updateCorridor = () => {
        const zBase = progress.zOffset;

        for (let i = 0; i < archCount; i++) {
          const archEl = archRefs.current[i];
          if (!archEl) continue;
          const rawZ = ((i / archCount) * CORRIDOR_DEPTH + zBase) % CORRIDOR_DEPTH;
          const z = rawZ - CORRIDOR_DEPTH + FRONT_CLIP_Z;
          const norm = (z + CORRIDOR_DEPTH - FRONT_CLIP_Z) / CORRIDOR_DEPTH;
          const opacity = Math.max(0, Math.min(0.42, Math.sin(norm * Math.PI) * 0.5));

          gsap.set(archEl, {
            z,
            opacity,
          });
        }

        for (let i = 0; i < tileCount; i++) {
          const tileEl = tileRefs.current[i];
          if (!tileEl) continue;

          const rawZ = ((i / tileCount) * CORRIDOR_DEPTH + zBase) % CORRIDOR_DEPTH;
          const z = rawZ - CORRIDOR_DEPTH + FRONT_CLIP_Z;
          const norm = (z + CORRIDOR_DEPTH - FRONT_CLIP_Z) / CORRIDOR_DEPTH;

          // Fade in cleanly from the far end and dissolve gently past the camera
          let opacity = 1;
          if (norm < 0.14) {
            opacity = norm / 0.14;
          } else if (norm > 0.85) {
            opacity = Math.max(0, (1 - norm) / 0.15);
          }

          const side = i % 2 === 0 ? -1 : 1;
          const rowAlt = Math.floor(i / 2) % 2 === 0 ? -1 : 1;
          const stageW = stage.clientWidth || 1200;
          const spreadBase = Math.min(480, Math.max(175, stageW * 0.31));
          const xSpread = side * (spreadBase + (i % 3) * 42);
          const yOffset = rowAlt * 64;
          const rotY = side * -18;

          gsap.set(tileEl, {
            x: xSpread,
            y: yOffset,
            z,
            rotationY: rotY,
            opacity: Math.max(0, Math.min(1, opacity)),
          });
        }
      };

      updateCorridor();

      if (reducedMotion) return;

      const tick = (_time: number, deltaTime: number) => {
        if (!pausedRef.current) {
          const dt = Math.min(deltaTime / 1000, 0.05);
          progress.zOffset = (progress.zOffset + dt * 215) % CORRIDOR_DEPTH;
          updateCorridor();
        }
      };

      gsap.ticker.add(tick);

      const handlePointerMove = (e: PointerEvent) => {
        if (!cameraRef.current) return;
        const rect = stage.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        gsap.to(cameraRef.current, {
          rotationY: nx * 4.5,
          rotationX: -ny * 3.5,
          duration: 0.9,
          ease: "power2.out",
          overwrite: "auto",
        });
      };

      stage.addEventListener("pointermove", handlePointerMove);

      return () => {
        gsap.ticker.remove(tick);
        stage.removeEventListener("pointermove", handlePointerMove);
      };
    }, stageRef);

    return () => ctx.revert();
  }, [cards]);

  return (
    <section
      id="top"
      aria-label="VRU BAKES Endless 3D Bakery Corridor"
      className="relative min-h-[88vh] w-full overflow-hidden bg-[#1B100D] text-[#FFF4E8]"
    >
      {/* Warm Cocoa Radial Depth Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(197, 138, 82, 0.16) 0%, rgba(59, 33, 26, 0.56) 36%, rgba(27, 16, 13, 0.98) 76%)",
        }}
      />

      {/* Perspective Corridor Grid Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(197,138,82,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(197,138,82,0.12) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
          maskImage:
            "radial-gradient(circle at 50% 50%, black 18%, transparent 72%)",
        }}
      />

      {/* 3D Endless Corridor Stage */}
      <div
        ref={stageRef}
        className="relative flex min-h-[88vh] w-full items-center justify-center overflow-hidden"
        style={{ perspective: "920px" }}
      >
        {/* 3D Camera Group */}
        <div
          ref={cameraRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Repeating Architectural Caramel Arch Frames */}
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={`arch-${idx}`}
              ref={(el) => {
                archRefs.current[idx] = el;
              }}
              className="absolute h-[540px] w-[760px] rounded-[28px] border border-[#C58A52]/25 shadow-[inset_0_0_60px_rgba(197,138,82,0.08)]"
              style={{ transformStyle: "preserve-3d" }}
            />
          ))}

          {/* Floating Framed Patisserie Showcases */}
          {cards.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                tileRefs.current[idx] = el;
              }}
              className="absolute w-[200px] overflow-hidden rounded-xl border border-[#C58A52]/35 bg-[#2A1813]/90 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:w-[235px]"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#1B100D]">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              </div>
              <div className="mt-2 px-1 pb-1">
                <p className="font-serif text-sm font-medium text-[#FFF4E8]">
                  {card.title}
                </p>
                <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#C58A52]">
                  {card.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Center Hero Editorial Overlay */}
        <div className="relative z-20 mx-auto max-w-3xl px-6 py-16 text-center">
          <div className="rounded-3xl border border-[#C58A52]/25 bg-[#1B100D]/72 px-6 py-10 shadow-[0_30px_90px_rgba(0,0,0,0.65)] backdrop-blur-md sm:px-12 sm:py-14">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.34em] text-[#C58A52]">
              ARTISAN PATISSERIE &amp; BAKERY
            </p>
            <h1 className="mt-4 font-serif text-5xl font-semibold tracking-tight text-[#FFF4E8] sm:text-6xl lg:text-7xl">
              VRU BAKES
            </h1>
            <p className="mt-3 font-serif text-xl italic text-[#E9D7C3] sm:text-2xl">
              Freshly Baked. Made With Love.
            </p>
            <p className="mx-auto mt-5 max-w-xl font-sans text-sm leading-relaxed text-[#E9D7C3]/85 sm:text-base">
              Step inside our endless patisserie corridor — small-batch celebration
              cakes, laminated French pastries, and handcrafted desserts baked warm
              every morning.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="#signature-creations"
                className="inline-flex items-center gap-2 rounded-full bg-[#C58A52] px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#1B100D] transition-colors hover:bg-[#FFF4E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A52]"
              >
                <span>Explore Picture Rail</span>
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    d="M8 3V13M8 13L3.5 8.5M8 13L12.5 8.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>

              <a
                href="#specialities"
                className="inline-flex items-center rounded-full border border-[#C58A52]/60 bg-[#3B211A]/65 px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#FFF4E8] transition-colors hover:border-[#FFF4E8] hover:bg-[#3B211A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A52]"
              >
                View Our Menu
              </a>
            </div>

            <div className="mt-6 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="rounded-full border border-[#E9D7C3]/20 px-3.5 py-1 font-sans text-[11px] tracking-wider text-[#E9D7C3]/75 transition-colors hover:border-[#C58A52]/60 hover:text-[#FFF4E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A52]"
              >
                {paused ? "Resume 3D Corridor" : "Pause 3D Corridor"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
