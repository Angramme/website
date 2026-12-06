import mePic from "../../public/portrait.jpg";
import Halftone from "@/comp/Halftone";
import Llink from "@/comp/link";
import DisplayArt from "@/comp/DisplayArt";
import { EmailShower } from "@/comp/sensitive";
import GridOverlay from "@/comp/GridOverlay";

// Modular grid, matching GridOverlay: 2 × 10 below md, 5 × 6 from md. Margins, gutters, --row (one row's height) and
// --title (the name's size) come from .page-grid in globals.css. Each name line fills one row, "Ozieblowski" over
// "Kacper", with the caption under them; -ml cancels the side bearing so the ink, not the box, sits on the column line.
// From md the page splits in two: columns 1–3 hold the information on one left edge (name in rows 1–2, row 3 left
// empty, caption in row 4, then the links and beside them the portrait in rows 5–6); the art fills the rest, blue in
// columns 4–5.
export default function Home() {
  return (
    <main className="page-grid h-dvh w-screen overflow-hidden p-[var(--margin)] grid grid-cols-2 md:grid-cols-5 grid-rows-[repeat(10,minmax(0,1fr))] md:grid-rows-6 gap-[var(--gap)] font-[family-name:var(--font-geist-sans)]">
      <DisplayArt />
      <GridOverlay />

      {/* The art keeps clear of everything marked data-art-avoid (see DisplayArt), so text needs no box behind it. */}
      <p data-art-avoid className="row-start-3 md:row-start-4 col-span-full md:col-span-2 self-start w-fit md:whitespace-nowrap text-xs md:text-[length:var(--caption)] leading-[1.3] text-[var(--foreground)] md:text-[var(--art)] [text-box:trim-both_cap_alphabetic]">
        Founding engineer at Attention Engineering. <br className="max-md:hidden" />
        Prev. Citadel, Optiver, IBM Research. <br className="max-md:hidden" />
        CS MSc, ETH Zürich. <br className="max-md:hidden" />
        Math + CS BSc, Sorbonne Université.
      </p>

      <h1 className="contents text-[length:var(--title)] font-medium leading-[0.9] tracking-[-0.045em] text-[var(--foreground)] md:text-[var(--art)]">
        <span data-art-avoid className="row-start-1 col-span-full self-start w-fit -ml-[0.044em] [text-box:trim-both_cap_alphabetic]">Ozieblowski</span>
        <span data-art-avoid className="row-start-2 col-span-full self-start w-fit -ml-[0.044em] [text-box:trim-both_cap_alphabetic]">Kacper</span>
      </h1>

      {/* The photo fills one column by two rows exactly, so all four of its edges sit on grid lines. */}
      <Halftone data-art-avoid className="row-start-4 row-span-2 md:row-start-5 md:row-span-2 col-start-1 md:col-start-2 w-full h-full text-[var(--foreground)]" src={mePic} alt="me" focusY={0.2} />

      {/* From md: column 1 split in two, contact then creative code, four links each on --line steps, so the first and
          third links of each hang from the tops of rows 5 and 6. The art keeps clear of the whole block, not just each
          link, so nothing shows between them. */}
      <nav data-art-avoid="md" className="row-start-7 row-span-4 md:row-start-5 md:row-span-2 col-span-2 md:col-start-1 md:col-span-1 grid grid-cols-subgrid grid-rows-subgrid md:grid-cols-2 md:grid-rows-[repeat(4,var(--line))] md:gap-x-[var(--gap)] md:gap-y-0 md:grid-flow-col [&>*]:self-start [&>*]:justify-self-start text-xl md:text-[length:var(--caption)] whitespace-nowrap">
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
