import Image from "next/image";
import mePic from "../../public/portrait.jpg";
import Llink from "@/comp/link";
import DisplayArt from "@/comp/DisplayArt";
import { EmailShower } from "@/comp/sensitive";
import GridOverlay from "@/comp/GridOverlay";
import FitWatcher from "@/comp/FitWatcher";

// Modular grid, matching GridOverlay: 2 × 10 below md, 5 × 6 from md. The md margin matches the art controls' p-10.
// --row is one row's height: the viewport minus margins and gutters, over the row count (phone: 2 × 1.5rem margin and
// 9 × 1.5rem gutters, over 10; md: 2 × 2.5rem margin and 5 × 1.5rem gutters, over 6). Each title line fills one row
// from cap height (0.72em in Instrument Serif) down to the deepest descender (g/j, 0.215em): 0.935em in total.
export default function Home() {
  return (
    <main className="group/page h-dvh w-screen overflow-hidden p-6 md:p-10 grid grid-cols-2 md:grid-cols-5 grid-rows-[repeat(10,minmax(0,1fr))] md:grid-rows-6 gap-6 [--row:calc((100dvh-16.5rem)/10)] md:[--row:calc((100dvh-12.5rem)/6)] font-[family-name:var(--font-geist-sans)]">
      <DisplayArt />
      <GridOverlay />
      <FitWatcher />

      <h1 className="contents font-[family-name:var(--font-display)] text-[calc(var(--row)/0.935)] leading-[0.9] tracking-[0.03em] text-[var(--foreground)] md:text-[var(--art)]">
        <span className="row-start-4 md:row-start-2 col-span-full md:col-start-2 md:col-end-[-1] md:group-data-[tight=true]/page:col-start-1 self-start w-fit -ml-[0.03em] bg-[var(--background)] pb-[0.215em] [text-box:trim-both_cap_alphabetic]">Kacper</span>
        <span data-surname className="row-start-5 md:row-start-3 col-span-full self-start w-fit -ml-[0.03em] bg-[var(--background)] pb-[0.215em] [text-box:trim-both_cap_alphabetic]">Ozieblowski</span>
      </h1>

      <Image className="row-start-2 row-span-2 md:row-start-3 md:row-span-2 col-start-1 md:col-start-4 self-start w-auto h-full aspect-square md:h-[calc(var(--row)*1.5+1.5rem)] md:aspect-square md:group-data-[tight=true]/page:row-start-1 md:group-data-[tight=true]/page:row-span-1 md:group-data-[tight=true]/page:col-start-1 md:group-data-[tight=true]/page:h-[var(--row)] object-cover rounded-lg grayscale" src={mePic} alt={"me"} />

      <nav className="row-start-7 row-span-4 md:row-start-5 md:row-span-2 col-span-2 md:col-start-2 md:col-span-4 grid grid-cols-subgrid grid-rows-subgrid md:grid-flow-col [&>*]:self-start [&>*]:justify-self-start text-xl md:text-[clamp(1.125rem,2vw,2rem)] whitespace-nowrap">
        <Llink href={'https://docs.google.com/viewer?url=https://github.com/Angramme/cv/raw/refs/heads/main/CV_OZIEBLOWSKI.pdf'} target="_blank">CV</Llink>
        <Llink href='https://www.linkedin.com/in/kacper-ozieblowski/' target="_blank">LinkedIn</Llink>
        <EmailShower />
        <Llink href='https://x.com/kozieblowski' target="_blank">X</Llink>
        <Llink href='https://github.com/Angramme' target="_blank">GitHub</Llink>
        <Llink href='https://www.shadertoy.com/user/Angramme' target="_blank">ShaderToy</Llink>
        <Llink href='https://shaderpark.com/user/angramme' target="_blank">ShaderPark</Llink>
        <Llink href='https://editor.p5js.org/kaoz/collections/BWUPOdDZq' target="_blank">p5.js</Llink>
      </nav>
    </main>
  );
}
