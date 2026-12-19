// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React from "react";

interface MapHudProps {
    pitch: number;
    lat: number;
    lng: number;
    altitude: number;
}

export const MapHud: React.FC<MapHudProps> = ({
    pitch,
    lat,
    lng,
    altitude,
    }) => {
    return (
        <div className="absolute bottom-3 right-3 md:bottom-4 md:right-4 2xl:bottom-6 2xl:right-6 z-10 flex items-center gap-2.5 md:gap-3.5 2xl:gap-4 bg-[#111622]/50 backdrop-blur-md border border-white/15 px-3 py-1.5 md:px-4 md:py-2.5 2xl:px-5 2xl:py-3 rounded-xl text-xs md:text-sm 2xl:text-base font-mono tabular-nums text-[#9ca3af] select-none pointer-events-none shadow-xl">
        <span>
            <strong className="text-[#e5e7eb]">{Math.round(pitch)}°</strong>
        </span>
        <span className="text-white/25">|</span>
        <span>
            <strong className="text-[#e5e7eb]">{lat.toFixed(4)}°</strong>
            {", "}
            <strong className="text-[#e5e7eb]">{lng.toFixed(4)}°</strong>
        </span>
        <span className="text-white/25">|</span>
        <span className="text-amber-400 font-semibold">{altitude}m</span>
        </div>
    );
};