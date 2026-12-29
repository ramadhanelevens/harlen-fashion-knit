"use client";

import { useState } from "react";
import { KnitImageFallback } from "@/components/shop/KnitImageFallback";

type SafeKnitPhotoProps = {
  src?: string | null;
  alt: string;
  categorySlug: string;
  productName: string;
  colorName?: string;
  colorHex?: string;
  className?: string;
  compact?: boolean;
};

/**
 * Menampilkan foto knitwear asli lokal secara default, dan hanya jatuh ke
 * KnitImageFallback bila file gambar tidak ditemukan atau gagal dimuat.
 */
export function SafeKnitPhoto({
  src,
  alt,
  categorySlug,
  productName,
  colorName,
  colorHex,
  className = "",
  compact = false,
}: SafeKnitPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <KnitImageFallback
        categorySlug={categorySlug}
        productName={productName}
        colorName={colorName}
        colorHex={colorHex}
        className={className}
        compact={compact}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover object-center ${className}`}
    />
  );
}
