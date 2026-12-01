// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React from "react";
import type { MissionStatus } from "../types/missions";

const STATUS_STYLES: Record<string, { dot: string; badge: string }> = {
    ASSIGNED: {
        dot: "bg-emerald-400",
        badge: "bg-emerald-500/20 border-emerald-500/30 text-emerald-300",
    },
    IN_PROGRESS: {
        dot: "bg-amber-400",
        badge: "bg-amber-500/20 border-amber-500/30 text-amber-300",
    },
    COMPLETED: {
        dot: "bg-blue-400",
        badge: "bg-[#2563eb]/20 border-[#2563eb]/40 text-blue-300",
    },
    CANCELLED: {
        dot: "bg-red-400",
        badge: "bg-red-500/20 border-red-500/30 text-red-300",
    },
};

const DEFAULT_STYLE = {
    dot: "bg-slate-400",
    badge: "bg-slate-500/20 border-slate-500/30 text-slate-300",
};

export const StatusBadge: React.FC<{ status: MissionStatus }> = ({ status }) => {
    const style = STATUS_STYLES[status] || DEFAULT_STYLE;

    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] font-mono font-medium uppercase whitespace-nowrap shrink-0 ${style.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
            {status.replace("_", " ")}
        </span>
    );
};