import mePic from "../../public/portrait.jpg";
import Halftone from "@/comp/Halftone";
import Llink from "@/comp/link";
import DisplayArt from "@/comp/DisplayArt";
import { EmailShower } from "@/comp/sensitive";
import GridOverlay from "@/comp/GridOverlay";

// Modular grid, matching GridOverlay: 2 × 10 below md, 5 × 6 from md. Margins, gutters, --row (one row's height) and
// --title (the name's size) come from .page-grid in globals.css. Each name line fills one row, "Kacper" over
// "Ozieblowski"; -ml cancels the side bearing so the ink, not the box, sits on the column line. Kacper's p descends
// into the gutter but misses Ozieblowski's b: the p's stem sits left of the b's.
export default function Home() {
  return (
    <main className="page-grid h-dvh w-screen overflow-hidden p-[var(--margin)] grid grid-cols-2 md:grid-cols-5 grid-rows-[repeat(10,minmax(0,1fr))] md:grid-rows-6 gap-[var(--gap)] font-[family-name:var(--font-geist-sans)]">
      <DisplayArt />
      <GridOverlay />

      {/* From md, text sits in whole fields cleared of art rather than in tight boxes: the caption's, the name's (rows
          2–3, columns 1–3), the nav's and the art controls'. Below md the text keeps tight boxes, so the art still
          shows on a phone's crowded grid. */}
      <p className="row-start-1 col-span-full md:col-span-1 self-start md:self-stretch w-fit md:w-auto bg-[var(--background)] text-sm md:text-[length:var(--caption)] leading-[1.3] text-[var(--foreground)] md:text-[var(--art)] [text-box:trim-both_cap_alphabetic]">
        Software engineer.<br />
        Computer science at ETH Zürich<br />
        and Sorbonne University.
      </p>

      <div className="hidden md:block row-start-2 row-span-2 col-start-1 col-span-3 bg-[var(--background)]" />
      <h1 className="contents text-[length:var(--title)] font-medium leading-[0.9] tracking-[-0.045em] text-[var(--foreground)] md:text-[var(--art)]">
        <span className="row-start-4 md:row-start-2 col-span-full self-start w-fit -ml-[0.044em] max-md:bg-[var(--background)] [text-box:trim-both_cap_alphabetic]">Kacper</span>
        <span className="row-start-5 md:row-start-3 col-span-full self-start w-fit -ml-[0.044em] max-md:bg-[var(--background)] [text-box:trim-both_cap_alphabetic]">Ozieblowski</span>
      </h1>

      {/* The photo fills one column by two rows exactly, so all four of its edges sit on grid lines. */}
      <Halftone className="row-start-2 row-span-2 md:row-start-3 md:row-span-2 col-start-1 md:col-start-4 w-full h-full bg-[var(--background)] text-[var(--foreground)]" src={mePic} alt="me" focusY={0.2} />

      <nav className="row-start-7 row-span-4 md:row-start-5 md:row-span-2 col-span-2 md:col-start-2 md:col-span-4 md:bg-[var(--background)] grid grid-cols-subgrid grid-rows-subgrid md:grid-flow-col [&>*]:self-start [&>*]:justify-self-start text-xl md:text-[length:var(--small)] whitespace-nowrap">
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
