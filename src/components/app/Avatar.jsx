// Round profile picture; falls back to the person's initials
export default function Avatar({ src, name = "", size = 40, className = "" }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "K";
  return (
    <span className={`avatar ${className}`} style={{ width: size, height: size, fontSize: Math.max(11, size * 0.34) }}>
      {src ? <img src={src} alt={name} /> : initials}
    </span>
  );
}
