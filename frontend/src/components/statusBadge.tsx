// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React from "react";
import type { MissionStatus } from "../types/missions";

const DOT_COLORS: Record<string, string> = {
    ASSIGNED: "bg-emerald-400",
    IN_PROGRESS: "bg-amber-400",
    COMPLETED: "bg-[#2563eb]",
    CANCELLED: "bg-red-400",
};

export const StatusBadge: React.FC<{ status: MissionStatus }> = ({ status }) => {
    const dotClass = DOT_COLORS[status] || "bg-slate-400";

    return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[12px] font-mono font-medium text-slate-200 uppercase">
        <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
        {status.replace("_", " ")}
        </span>
    );
};