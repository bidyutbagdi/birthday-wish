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

export default function Home() {
  return (
    <ShowtimeCountdown
      // change this date to the desired countdown target date
      showPreviewButton={true}
      targetDate={new Date("2026-04-12T00:00:00+05:30")}
    >
      <div className=" h-full w-full overflow-x-hidden overflow-y-scroll snap-y snap-mandatory bg-zinc-50 dark:bg-black select-none scroll-smooth">
        <section className="h-screen  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <iframe
            src="/birthday.html"
            title="Birthday Reveal"
            style={{
              width: "100vw",
              height: "100vh",
              border: "none",
              display: "block",
            }}
            allow="autoplay"
          />
        </section>

        <section className="h-screen  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <HeroSection />
        </section>

        <section className="h-screen  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <FloatingNotes />
          <LoveGallery />
        </section>

        <section className="h-screen  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <DoodleBackgroundDemo />
        </section>

        <section className="h-screen w-full snap-start overflow-y-scroll snap-always shrink-0 relative ">
          <StellarCardGallerySingle />
        </section>

        <section className="h-screen w-full snap-start snap-always shrink-0 overflow-hidden relative z-10">
          <PhotoGrid
            className="!h-screen"
            photos={[
              "/ref/photo1.jpg",
              "/ref/photo2.jpg",
              "/ref/photo3.jpg",
              "/ref/photo4.jpg",
              "/ref/photo5.jpg",
              "/ref/photo6.jpg",
              "/ref/photo7.jpg",
              "/ref/photo8.jpg",
              "/ref/photo9.jpg",
            ]}
          />
        </section>

        {/* RubReveal + Pendulum card: ek hi tag, dono sections apne aap bante hain */}
        <RubRevealPendulum
          rub={{
            photo: "/ref/g2.jpeg",
            heading: "Happy Birthday",
            wish: "Yahan apna birthday message likhein.",
          }}
          card={{
            photo: "/ref/g3.jpeg",
            name: "Sweety",
            line: "Queen of smiles & late night chats",
            small: "Official birthday girl",
            footer: "Born to shine, one more year of you.",
          }}
        />

        <section className="h-screen  w-full snap-start snap-always shrink-0 overflow-visible relative z-10">
          <iframe
            src="/last.html"
            title="Birthday Reveal"
            style={{
              width: "100vw",
              height: "100vh",
              border: "none",
              display: "block",
            }}
            allow="autoplay"
          />
        </section>
      </div>
    </ShowtimeCountdown>
  );
}
