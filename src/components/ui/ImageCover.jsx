import { Image as ImageIcon } from "lucide-react";

// Shows a real image when `src` is given, otherwise a tasteful placeholder.
// Drop exported images in src/assets/ and pass them in via data/landingData.js
export default function ImageCover({ src, alt = "", tone = 0, className = "" }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={`cover ${className}`} />;
  return (
    <div className={`cover cover-placeholder tone-${tone % 4} ${className}`} role="img" aria-label={alt || "Image placeholder"}>
      <ImageIcon size={28} strokeWidth={1.5} />
    </div>
  );
}
