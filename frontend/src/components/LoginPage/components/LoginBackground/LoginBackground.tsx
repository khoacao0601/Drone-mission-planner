// Copyright (c) 2026 Khoa Cao. All rights reserved.

export const LoginBackground: React.FC = () => {
    return(
        <>
            {/* BACKGROUND LAYER: SKY (TOP) & EARTH (BOTTOM) */}
            <div className="absolute inset-0 pointer-events-none flex flex-col">
                {/* Top half: Sky atmospheric gradient */}
                <div className="h-1/2 w-full bg-gradient-to-b from-sky-950 via-[#0a2540] to-[#0f172a] relative">
                {/* Horizon glow */}
                <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[700px] h-64 bg-cyan-400/15 rounded-full blur-3xl" />
                </div>

                {/* Bottom half: Earth/Ground terrain gradient */}
                <div className="h-1/2 w-full bg-gradient-to-b from-[#0f172a] via-[#0d140e] to-[#080b08] relative border-t border-cyan-500/20">
                {/* Tactical 3D ground coordinate grid */}
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:24px_24px]" />
                <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/80 to-transparent" />
                </div>
            </div>

            {/* 3D FLIGHT PATH & GOLDEN DROP-LINES LAYER */}
            <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-0"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1440 900"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <defs>
                <linearGradient id="flightGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.1" />
                    <stop offset="50%" stopColor="#00f0ff" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                </defs>

                {/* Drop-lines: Vertical lines from aerial waypoints down to ground (y=450 horizon) */}
                <line x1="280" y1="260" x2="280" y2="450" stroke="#ffd700" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
                <circle cx="280" cy="450" r="3" fill="#ffd700" opacity="0.8" />

                <line x1="520" y1="180" x2="520" y2="450" stroke="#ffd700" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
                <circle cx="520" cy="450" r="3" fill="#ffd700" opacity="0.8" />

                <line x1="920" y1="210" x2="920" y2="450" stroke="#ffd700" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
                <circle cx="920" cy="450" r="3" fill="#ffd700" opacity="0.8" />

                <line x1="1180" y1="310" x2="1180" y2="450" stroke="#ffd700" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
                <circle cx="1180" cy="450" r="3" fill="#ffd700" opacity="0.8" />

                {/* 3D Flight Path curve */}
                <path
                d="M 50,380 C 220,330 280,260 520,180 C 720,120 780,240 920,210 C 1080,180 1140,320 1390,290"
                fill="none"
                stroke="url(#flightGlow)"
                strokeWidth="3.5"
                filter="url(#glow)"
                />

                {/* Aerial waypoints */}
                <circle cx="280" cy="260" r="5" fill="#ffffff" stroke="#00f0ff" strokeWidth="2.5" />
                <circle cx="520" cy="180" r="6" fill="#ffffff" stroke="#00f0ff" strokeWidth="3" />
                <circle cx="920" cy="210" r="6" fill="#ffffff" stroke="#00f0ff" strokeWidth="3" />
                <circle cx="1180" cy="310" r="5" fill="#ffffff" stroke="#00f0ff" strokeWidth="2.5" />
            </svg>
        </>
    )
}