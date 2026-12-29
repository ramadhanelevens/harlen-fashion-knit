"use client";

import React from "react";

type KnitImageFallbackProps = {
  categorySlug: string;
  productName: string;
  colorName?: string;
  colorHex?: string;
  className?: string;
  compact?: boolean;
};

/**
 * Menghitung apakah warna hex tergolong gelap untuk menyesuaikan kontras garis & teks label.
 */
function isDarkHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

function GarmentSilhouette({
  categorySlug,
  fillHex,
  strokeHex,
  accentHex,
}: {
  categorySlug: string;
  fillHex: string;
  strokeHex: string;
  accentHex: string;
}) {
  switch (categorySlug) {
    case "cardigan-rajut":
      return (
        <g>
          {/* Lengan & badan cardigan V-neck berkancing + pita coquette */}
          <path
            d="M84 96 L52 145 L66 196 L86 192 L92 142 L92 222 L148 222 L148 142 L154 192 L174 196 L188 145 L156 96 L136 90 L120 124 L104 90 Z"
            fill={fillHex}
            stroke={strokeHex}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <line
            x1="120"
            y1="124"
            x2="120"
            y2="222"
            stroke={strokeHex}
            strokeWidth="2"
          />
          {[142, 162, 182, 202].map((y) => (
            <circle
              key={y}
              cx="120"
              cy={y}
              r="3"
              fill={accentHex}
              stroke={strokeHex}
              strokeWidth="1.2"
            />
          ))}
          {/* Pita coquette kecil di dada */}
          <path
            d="M112 132 Q120 126 128 132 Q120 138 112 132 Z"
            fill={accentHex}
            opacity="0.85"
          />
        </g>
      );

    case "sweater-pullover":
      return (
        <g>
          {/* Sweater pullover berkerah bulat & pola cable */}
          <path
            d="M82 94 L46 144 L62 198 L84 192 L90 140 L90 220 L150 220 L150 140 L156 192 L178 198 L194 144 L158 94 L138 88 Q120 104 102 88 Z"
            fill={fillHex}
            stroke={strokeHex}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Tekstur cable knit vertikal */}
          <path
            d="M106 116 Q112 136 106 156 Q100 176 106 196 M134 116 Q128 136 134 156 Q140 176 134 196"
            fill="none"
            stroke={strokeHex}
            strokeWidth="1.8"
            strokeDasharray="4 3"
            opacity="0.7"
          />
          <rect
            x="90"
            y="208"
            width="60"
            height="12"
            rx="3"
            fill={accentHex}
            opacity="0.35"
          />
        </g>
      );

    case "knit-vest":
      return (
        <g>
          {/* Rompi rajut V-neck tanpa lengan */}
          <path
            d="M92 92 L78 134 C86 144 86 164 82 216 L158 216 C154 164 154 144 162 134 L148 92 L134 88 L120 132 L106 88 Z"
            fill={fillHex}
            stroke={strokeHex}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M104 92 L120 136 L136 92"
            fill="none"
            stroke={accentHex}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="84"
            y1="204"
            x2="156"
            y2="204"
            stroke={accentHex}
            strokeWidth="3"
          />
        </g>
      );

    case "knit-top-camisole":
      return (
        <g>
          {/* Camisole / knit top kerah sweetheart & tali tipis */}
          <path
            d="M96 90 L96 122 Q108 134 120 124 Q132 134 144 122 L144 90 M92 122 L84 214 L156 214 L148 122 Q132 136 120 124 Q108 136 92 122 Z"
            fill={fillHex}
            stroke={strokeHex}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Tekstur ribbed vertikal */}
          {[102, 114, 126, 138].map((x) => (
            <line
              key={x}
              x1={x}
              y1="138"
              x2={x}
              y2="208"
              stroke={strokeHex}
              strokeWidth="1.2"
              opacity="0.35"
            />
          ))}
        </g>
      );

    case "knit-skirt-dress":
      return (
        <g>
          {/* Dress / rok rajut siluet A-line berlipit */}
          <path
            d="M98 86 L142 86 L148 132 L170 228 L70 228 L92 132 Z"
            fill={fillHex}
            stroke={strokeHex}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M92 132 Q120 140 148 132"
            fill="none"
            stroke={accentHex}
            strokeWidth="3"
          />
          {[96, 112, 128, 144].map((x) => (
            <line
              key={x}
              x1="120"
              y1="138"
              x2={x}
              y2="224"
              stroke={strokeHex}
              strokeWidth="1.2"
              opacity="0.35"
            />
          ))}
        </g>
      );

    default:
      // knit-set-accessories
      return (
        <g>
          {/* Topi beret + syal rajut */}
          <ellipse
            cx="120"
            cy="118"
            rx="44"
            ry="20"
            fill={fillHex}
            stroke={strokeHex}
            strokeWidth="2.5"
          />
          <path
            d="M120 94 L120 98"
            stroke={strokeHex}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M88 156 Q120 144 152 156 L156 176 Q120 166 84 176 Z"
            fill={fillHex}
            stroke={strokeHex}
            strokeWidth="2.3"
          />
          <path
            d="M100 174 L94 222 L114 222 L118 172"
            fill={fillHex}
            stroke={strokeHex}
            strokeWidth="2.2"
          />
          <path
            d="M128 172 L134 214 L152 214 L144 174"
            fill={accentHex}
            opacity="0.7"
            stroke={strokeHex}
            strokeWidth="2"
          />
        </g>
      );
  }
}

export function KnitImageFallback({
  categorySlug,
  productName,
  colorName,
  colorHex = "#F3D8DF",
  className = "",
  compact = false,
}: KnitImageFallbackProps) {
  const dark = isDarkHex(colorHex);
  const strokeHex = dark ? "#FFFBF8" : "#3E2C30";
  const accentHex = dark ? "#F3D8DF" : "#C97B8D";
  const patternId = React.useId();

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: "#FBF1F3",
        backgroundImage: `radial-gradient(circle at 50% 35%, ${colorHex}26 0%, #FBF1F3 72%)`,
      }}
      role="img"
      aria-label={`${productName}${colorName ? ` warna ${colorName}` : ""}`}
    >
      <svg
        viewBox="0 0 240 320"
        className="h-full w-full select-none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id={patternId}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 8 Q4 2 8 8 Q12 14 16 8"
              fill="none"
              stroke={colorHex}
              strokeWidth="0.9"
              opacity="0.24"
            />
          </pattern>
        </defs>

        {/* Latar tekstur rajut halus */}
        <rect width="240" height="320" fill={`url(#${patternId})`} />

        {/* Lingkaran halo pastel */}
        <circle
          cx="120"
          cy="155"
          r="76"
          fill={colorHex}
          opacity={dark ? 0.16 : 0.25}
        />

        {/* Siluet busana rajut sesuai kategori */}
        <GarmentSilhouette
          categorySlug={categorySlug}
          fillHex={colorHex}
          strokeHex={strokeHex}
          accentHex={accentHex}
        />
      </svg>

      {!compact && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-full border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)]/90 px-3 py-1 text-[11px] text-[var(--text-espresso)] backdrop-blur-sm">
          <span className="truncate font-medium">{productName}</span>
          {colorName && (
            <span className="flex shrink-0 items-center gap-1.5 text-[var(--text-muted)]">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-[var(--border-oatmeal)]"
                style={{ backgroundColor: colorHex }}
              />
              {colorName}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
