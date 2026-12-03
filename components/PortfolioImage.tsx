"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import {
  optimizeCloudinaryUrl,
  type CloudinaryOptimizeOptions,
} from "@/lib/cloudinary-url";

interface PortfolioImageProps extends Omit<ImageProps, "src" | "onError"> {
  src?: string | null;
  fallbackSrc?: string;
  hideOnError?: boolean;
  optimize?: CloudinaryOptimizeOptions | false;
}

function isLocalOrSvgUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    url.startsWith("/uploads/") ||
    lower.endsWith(".svg") ||
    lower.includes(".svg?") ||
    url.startsWith("data:")
  );
}

/**
 * Resilient Next.js Image wrapper for Cloudinary-backed portfolio media.
 * Applies Cloudinary f_auto/q_auto transforms and falls back gracefully
 * if a remote or legacy image fails to load, preventing broken icons or layout shifts.
 */
export function PortfolioImage({
  src,
  fallbackSrc = "/images/project-placeholder.svg",
  hideOnError = false,
  optimize = { width: 1200, crop: "limit" },
  alt,
  unoptimized,
  ...rest
}: PortfolioImageProps) {
  const rawSrc = (src || "").trim();
  const resolvedPrimary = rawSrc
    ? optimize === false
      ? rawSrc
      : optimizeCloudinaryUrl(rawSrc, optimize)
    : fallbackSrc;

  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!rawSrc && hideOnError) {
    return null;
  }

  const hasErrored = failedSrc !== null && failedSrc === resolvedPrimary;
  if (hasErrored && hideOnError) {
    return null;
  }

  const activeSrc = hasErrored ? fallbackSrc : resolvedPrimary;

  return (
    <Image
      {...rest}
      src={activeSrc}
      alt={alt}
      unoptimized={Boolean(unoptimized || isLocalOrSvgUrl(activeSrc))}
      onError={() => {
        if (activeSrc !== fallbackSrc || hideOnError) {
          setFailedSrc(resolvedPrimary);
        }
      }}
    />
  );
}
