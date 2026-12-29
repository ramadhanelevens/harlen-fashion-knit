import React from "react";

type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function BrandLogo({ size = "md", className = "" }: BrandLogoProps) {
  const iconSize = size === "sm" ? 28 : size === "lg" ? 40 : 34;
  const titleClass =
    size === "sm"
      ? "text-lg"
      : size === "lg"
        ? "text-2xl sm:text-3xl"
        : "text-xl sm:text-2xl";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Custom SVG Mark: Arch lembut + Monogram H + Aksen Pita Coquette */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Bingkai arch pastel */}
        <path
          d="M6 20C6 11.1634 12.268 4 20 4C27.732 4 34 11.1634 34 20V32C34 34.2091 32.2091 36 30 36H10C7.79086 36 6 34.2091 6 32V20Z"
          fill="#FBF1F3"
          stroke="#C97B8D"
          strokeWidth="1.5"
        />
        {/* Monogram H tipis */}
        <path
          d="M14.5 13V28M25.5 13V28M14.5 20.5H25.5"
          stroke="#3E2C30"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        {/* Pita coquette mungil di puncak arch */}
        <path
          d="M20 9.5C18.2 7.8 15.8 8.2 15.8 9.8C15.8 11.2 18.2 11.2 20 9.5ZM20 9.5C21.8 7.8 24.2 8.2 24.2 9.8C24.2 11.2 21.8 11.2 20 9.5Z"
          fill="#F3D8DF"
          stroke="#C97B8D"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>

      {/* Wordmark Tipografi */}
      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial italic font-semibold tracking-tight text-[#3E2C30] ${titleClass}`}
        >
          Harlen
        </span>
        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-[#7D676B]">
          Fashion
        </span>
      </span>
    </span>
  );
}
