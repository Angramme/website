"use client";

import { useEffect, useState } from "react";

// Dev-only overlay of the page grid; toggle with "g", or open with ?grid. Mirrors main's padding, columns and gutters,
// and its rows (10 below md, 6 from md) separated by the same gutter.
function GridOverlay() {
    const [on, setOn] = useState(false);

    useEffect(() => {
        if (new URLSearchParams(location.search).has("grid")) setOn(true);
        const handle = (e: KeyboardEvent) => {
            if (e.key === "g" && !e.metaKey && !e.ctrlKey && !e.altKey) setOn(x => !x);
        };
        addEventListener("keydown", handle);
        return () => removeEventListener("keydown", handle);
    }, []);

    if (!on) return null;

    return <div className="pointer-events-none fixed inset-0 z-50 p-6 md:p-10 grid grid-cols-2 md:grid-cols-5 gap-x-6 outline outline-1 -outline-offset-[1px] outline-red-500/40">
        {Array.from({ length: 5 }, (_, i) =>
            <div
                key={i}
                className={`bg-red-500/10 border-x border-red-500/40 ${i >= 2 ? "hidden md:block" : ""}`}
            />
        )}
        <div className="absolute inset-6 md:inset-10 grid grid-rows-[repeat(10,minmax(0,1fr))] md:grid-rows-6 gap-y-6">
            {Array.from({ length: 10 }, (_, i) =>
                <div key={i} className={`bg-red-500/10 border-y border-red-500/40 ${i >= 6 ? "md:hidden" : ""}`} />
            )}
        </div>
    </div>;
}

// Constant-folded at build time, so the production bundle drops the component entirely.
export default process.env.NODE_ENV === "production" ? () => null : GridOverlay;
