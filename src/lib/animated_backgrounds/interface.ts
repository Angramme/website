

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
    // and margins left empty. xs/ys are the cells' left/top edges.
    cells: () => { size: number, xs: number[], ys: number[] },
};

export type Runner = (args: runnerArgs) => ()=>void;