import { ToggleSection } from "@/components/ToggleSection";
import { HeroSection } from "../components/sections/HeroSection";
import {
  DraggableCardBody,
  DraggableCardContainer,
} from "@/components/DraggableCards";
import LoveGallery from "@/components/LoveGallery";
import StellarCardGallerySingle from "@/components/NewWorld";
import Book from "@/components/Book";
import { Section } from "lucide-react";
import DoodleBackgroundDemo from "@/components/DoodleBg";
import FloatingNotes from "@/components/Butterfly";
import ShowtimeCountdown from "@/components/Curtain";
import PhotoGrid from "@/components/sections/PhotoGrid";
import RubRevealPendulum from "@/components/sections/RubReveal";
import AsciiPortrait from "@/components/AsciiPortrait";
import BirthdayEnvelope from "@/components/BirthdayEnvelope";

export default function Home() {
  return (
    <ShowtimeCountdown
      // change this date to the desired countdown target date
      showPreviewButton={true}
      targetDate={new Date("2026-04-12T00:00:00+05:30")}
    >
      <div className=" h-full w-full overflow-x-hidden overflow-y-scroll snap-y snap-proximity md:snap-mandatory bg-zinc-50 dark:bg-black select-none scroll-smooth">
        <section className="h-dvh  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <iframe
            src="/birthday.html"
            title="Birthday Reveal"
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              display: "block",
            }}
            allow="autoplay"
          />
        </section>

        <section className="h-dvh  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <HeroSection />
        </section>

        <section className="h-dvh  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <FloatingNotes />
          <LoveGallery />
        </section>

        <section className="h-dvh  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <DoodleBackgroundDemo />
        </section>

        <section className="h-dvh w-full snap-start overflow-y-scroll snap-always shrink-0 relative ">
          <StellarCardGallerySingle />
        </section>

        <section className="h-dvh w-full snap-start snap-always shrink-0 overflow-hidden relative z-10">
          <PhotoGrid
            className="!h-dvh"
            photos={[
              "/ref/K.jpeg",
              "/ref/L.jpeg",
              "/ref/M.jpeg",
              "/ref/N.jpeg",
              "/ref/O.jpeg",
              "/ref/P.jpeg",
              "/ref/Q.jpeg",
              "/ref/R.jpeg",
              "/ref/S.jpeg",
              "/ref/A.jpeg",
              "/ref/B.jpeg",
              "/ref/C.jpeg",
              "/ref/D.jpeg",
              "/ref/E.jpeg",
              "/ref/F.jpeg",
              "/ref/G.jpeg",
              "/ref/H.jpeg",
              "/ref/I.jpeg",
              "/ref/J.jpeg",
            ]}
          />
        </section>

        {/* RubReveal + Pendulum card: ek hi tag, dono sections apne aap bante hain */}
        <RubRevealPendulum
          rub={{
            photo: "/ref/gb.png",
            heading: "Happy Birthday",
            wish: "পাতার ওপর আঙুল দিয়ে ঘষো ❤️",
          }}
          card={{
            photo: "/ref/gb.png",
            name: "Goluu..",
            line: "Queen of smiles & late night chats",
            small: "Official birthday girl",
            footer: "Born to shine, one more year of you.",
          }}
        />

        <section className="h-dvh  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <iframe
            src="/last.html"
            title="Birthday Reveal"
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              display: "block",
            }}
            allow="autoplay"
          />
        </section>

        {/* Birthday envelope: aakhri page se pehle */}
        <section className="h-dvh w-full snap-start snap-always shrink-0 overflow-hidden relative z-10">
          <BirthdayEnvelope name="Goluu" />
        </section>

        {/* ASCII portrait: sabse aakhri page */}
        <section className="h-dvh w-full snap-start snap-always shrink-0 overflow-hidden relative z-10 flex items-center justify-center bg-[#070709]">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(255,184,105,.14), transparent 60%)",
            }}
          />
          <AsciiPortrait caption="Happy Birthday, Goluu.. ✦" />
        </section>
      </div>
    </ShowtimeCountdown>
  );
}
