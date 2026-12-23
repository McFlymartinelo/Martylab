import { useState, type ReactNode } from "react";

/** Image d'une application : `fallback` la remplace si elle manque ou échoue. */
export function RemoteImage({
  src,
  fallback = null,
  className,
  eager = false,
}: {
  src: string | null;
  fallback?: ReactNode;
  className?: string;
  eager?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return fallback;
  }

  return (
    <img
      src={src}
      alt=""
      loading={eager ? "eager" : "lazy"}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
