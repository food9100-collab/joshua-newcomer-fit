"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

interface OptionalAssetImageProps {
  src: string;
  alt: string;
  containerClassName?: string;
  imageClassName?: string;
  fallbackClassName?: string;
  fallbackLabel?: string;
  sizes?: string;
  priority?: boolean;
}

export function OptionalAssetImage({
  src,
  alt,
  containerClassName,
  imageClassName,
  fallbackClassName,
  fallbackLabel = "IMAGE",
  sizes = "100vw",
  priority = false
}: OptionalAssetImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={cn("relative overflow-hidden", containerClassName)}>
      {hasError ? (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center rounded-[inherit] text-xs tracking-[0.18em] text-zinc-600",
            fallbackClassName
          )}
        >
          {fallbackLabel}
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={cn("object-contain", imageClassName)}
          priority={priority}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}
