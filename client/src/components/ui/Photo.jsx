import { useState } from "react";
import { ImageOff } from "lucide-react";
import { imageAt } from "../../utils/image";

export default function Photo({ src, alt, width = 800, className = "", eager = false }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div role="img" aria-label={alt} className={`flex items-center justify-center bg-sand text-muted ${className}`}>
        <ImageOff className="h-8 w-8" />
      </div>
    );
  }

  return (
    <img
      src={imageAt(src, width)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailedSrc(src)}
      className={`bg-sand object-cover ${className}`}
    />
  );
}
