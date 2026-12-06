

export type runnerArgs = {
    canvas: HTMLCanvasElement,
    is_phone: boolean,
    darkmode: boolean,
    safeAddEventListener: (t:string, cb:EventListener, opt?:AddEventListenerOptions)=>void,
    getwinsize () : [number, number],
    isVisible: () => boolean,
    transition: () => number,
    // Displaces a point (canvas px) outward around the cursor; apply it to shape origins, not their geometry.
    warp: (x: number, y: number) => [number, number],
    // Square cells for grid-based art, inside the page grid's columns (canvas px): each column split evenly, gutters
    // and margins left empty, and cells touching the page's text left out. list holds the cells' [left, top] corners.
    cells: () => { size: number, list: [number, number][] },
    // Signed distance (canvas px) from a point to the nearest text the art keeps clear of; negative inside it.
    // Free-moving art fades or steers by it.
    clearance: (x: number, y: number) => number,
    // The colour to draw in (the canvas's CSS text colour).
    ink: string,
};

export type Runner = (args: runnerArgs) => ()=>void;