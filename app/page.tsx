import { Hero } from "@/components/sections/hero";
import { Marquee } from "@/components/sections/marquee";
import { Work } from "@/components/sections/work";
import { Method } from "@/components/sections/method";
import { Experience } from "@/components/sections/experience";
import { Stack } from "@/components/sections/stack";
import { Archive } from "@/components/sections/archive";
import { Credentials } from "@/components/sections/credentials";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Marquee />
        <Work />
        <Method />
        <Experience />
        <Stack />
        <Archive />
        <Credentials />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
