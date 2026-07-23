"use client";

import { ISLAND_AREAS } from "@/lib/islands";

const ROUTE_ORDER = [
  "idea-cove",
  "launch-beach",
  "customer-jungle",
  "pivot-valley",
  "team-village",
  "funding-mountain",
  "growth-peak",
  "burnout-bay",
];

export type AreaState = "unlocked" | "locked" | "offroute";

export function IslandMap({
  areaStates,
  onAreaClick,
}: {
  areaStates: Record<string, AreaState>;
  onAreaClick?: (areaId: string) => void;
}) {
  const routePoints = ROUTE_ORDER.map((id) => ISLAND_AREAS.find((a) => a.id === id)!);
  const routePath = routePoints
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = routePoints[i - 1];
      const mx = (prev.x + p.x) / 2 + (i % 2 === 0 ? 28 : -28);
      const my = (prev.y + p.y) / 2 + (i % 2 === 0 ? -22 : 22);
      return `Q ${mx} ${my} ${p.x} ${p.y}`;
    })
    .join(" ");

  return (
    <svg
      viewBox="0 0 1000 720"
      role="img"
      aria-label="Your island map — areas unlock as you complete challenges"
      className="h-auto w-full select-none"
    >
      <defs>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a8dbd6" />
          <stop offset="100%" stopColor="#7cc4c9" />
        </linearGradient>
        <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3e0b3" />
          <stop offset="100%" stopColor="#e8cf9d" />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9ccb84" />
          <stop offset="100%" stopColor="#7bb267" />
        </linearGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#073649" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Ocean */}
      <rect width="1000" height="720" fill="url(#water)" rx="28" />
      {[
        [95, 120], [880, 95], [930, 640], [70, 650], [500, 60], [60, 320], [950, 360],
      ].map(([x, y], i) => (
        <path
          key={i}
          d={`M ${x - 22} ${y} q 11 -9 22 0 q 11 9 22 0`}
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      ))}

      {/* A little expedition boat */}
      <text x="80" y="215" fontSize="34" className="animate-drift" style={{ transformOrigin: "80px 215px" }}>
        ⛵
      </text>
      <text x="905" y="560" fontSize="26">🐬</text>

      {/* Island landmass */}
      <g filter="url(#soft)">
        <path
          d="M 130 470 C 95 380 175 295 255 272 C 290 175 415 112 520 135
             C 625 95 765 125 825 195 C 905 228 945 330 902 408
             C 945 480 885 565 792 585 C 720 655 560 678 448 645
             C 330 675 205 622 162 558 C 122 536 112 505 130 470 Z"
          fill="url(#sand)"
        />
        <path
          d="M 190 460 C 165 390 230 320 300 300 C 330 220 430 165 525 185
             C 615 152 730 175 780 235 C 850 265 880 340 845 405
             C 880 465 830 535 750 552 C 690 610 555 630 460 602
             C 360 628 255 585 222 532 C 190 515 180 492 190 460 Z"
          fill="url(#grass)"
        />
      </g>

      {/* Funding Mountain range */}
      <g>
        <polygon points="440,262 502,138 566,262" fill="#8d9aa5" />
        <polygon points="502,138 528,190 540,178 566,262 502,262" fill="#7a8792" opacity="0.7" />
        <polygon points="478,186 502,138 528,190 514,180 502,196 490,178" fill="#f4f7f8" />
        <polygon points="560,262 610,180 662,262" fill="#9aa6b0" />
        <polygon points="592,208 610,180 630,210 618,202 610,214 602,200" fill="#eef2f4" />
      </g>
      {/* Growth Peak */}
      <polygon points="748,262 792,186 838,262" fill="#84a06f" />

      {/* Scenery */}
      {[
        [268, 336, 26], [586, 470, 30], [676, 500, 24], [352, 545, 26],
        [706, 300, 22], [212, 486, 22],
      ].map(([x, y, size], i) => (
        <text key={i} x={x} y={y} fontSize={size} textAnchor="middle">🌴</text>
      ))}
      <text x="452" y="356" fontSize="20" textAnchor="middle">🏕️</text>
      <text x="878" y="435" fontSize="20" textAnchor="middle">🌊</text>

      {/* Expedition route */}
      <path
        d={routePath}
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.9"
        strokeWidth="4"
        strokeLinecap="round"
        className="route-path"
      />

      {/* Area markers */}
      {ISLAND_AREAS.map((area) => {
        const state = areaStates[area.id] ?? "offroute";
        const clickable = !!onAreaClick && state !== "offroute";
        return (
          <g
            key={area.id}
            transform={`translate(${area.x} ${area.y})`}
            onClick={clickable ? () => onAreaClick(area.id) : undefined}
            className={clickable ? "cursor-pointer" : undefined}
            opacity={state === "offroute" ? 0.45 : 1}
          >
            <title>
              {area.name} — {state === "unlocked" ? "unlocked!" : state === "locked" ? "complete a challenge here to unlock" : "not on your route today"}
            </title>
            {state === "unlocked" && (
              <circle r="34" fill="#f2b705" opacity="0.35">
                <animate attributeName="r" values="30;38;30" dur="3s" repeatCount="indefinite" />
              </circle>
            )}
            <circle
              r="27"
              fill={state === "unlocked" ? "#ffffff" : "#f2ede1"}
              stroke={state === "unlocked" ? "#f2b705" : "#b8b1a3"}
              strokeWidth="3.5"
              strokeDasharray={state === "unlocked" ? undefined : "5 5"}
            />
            <text
              y="9"
              textAnchor="middle"
              fontSize="26"
              opacity={state === "unlocked" ? 1 : 0.5}
            >
              {area.emoji}
            </text>
            {state === "unlocked" && (
              <text x="20" y="-18" fontSize="18">🚩</text>
            )}
            <text
              y="50"
              textAnchor="middle"
              fontSize="17"
              fontWeight="800"
              fill={state === "unlocked" ? "#251f14" : "#5c564a"}
              style={{ fontFamily: "var(--font-body)" }}
            >
              {area.name}
            </text>

            {/* Fog over still-locked areas */}
            {state === "locked" && (
              <g className="pointer-events-none" opacity="0.9">
                <g className="animate-drift">
                  <ellipse cx="-16" cy="-8" rx="30" ry="15" fill="#eef0ee" />
                  <ellipse cx="16" cy="-2" rx="26" ry="13" fill="#e3e7e5" />
                  <ellipse cx="0" cy="6" rx="34" ry="14" fill="#f4f6f4" />
                </g>
                <text y="6" textAnchor="middle" fontSize="15" opacity="0.85">🔒</text>
              </g>
            )}
          </g>
        );
      })}

      {/* Compass */}
      <g transform="translate(944 78)" opacity="0.9">
        <circle r="26" fill="#ffffff" stroke="#0b4f6c" strokeWidth="2.5" />
        <path d="M 0 -17 L 5 0 L 0 17 L -5 0 Z" fill="#d94f3b" />
        <text y="-32" textAnchor="middle" fontSize="13" fontWeight="800" fill="#073649">N</text>
      </g>
    </svg>
  );
}
