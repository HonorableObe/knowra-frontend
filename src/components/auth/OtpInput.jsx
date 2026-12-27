import { useEffect, useRef } from "react";

// Six boxes for a one-time code. Handles typing, backspace, arrow keys and pasting a whole code.
export default function OtpInput({ digits, onChange, length = 6 }) {
  const refs = useRef([]);
  useEffect(() => { refs.current[0]?.focus(); }, []);

  function change(i, value) {
    const v = value.replace(/\D/g, "");
    const next = [...digits];
    if (!v) { next[i] = ""; onChange(next); return; }
    v.slice(0, length - i).split("").forEach((ch, k) => { next[i + k] = ch; });
    onChange(next);
    refs.current[Math.min(i + v.length, length - 1)]?.focus();
  }

  function keyDown(i, e) {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < length - 1) refs.current[i + 1]?.focus();
  }

  function paste(e) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!text) return;
    e.preventDefault();
    onChange(Array.from({ length }, (_, i) => text[i] || ""));
    refs.current[Math.min(text.length, length - 1)]?.focus();
  }

  return (
    <div className="otp" onPaste={paste}>
      {digits.map((d, i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={length}
          aria-label={`Digit ${i + 1}`} onChange={(e) => change(i, e.target.value)}
          onKeyDown={(e) => keyDown(i, e)} onFocus={(e) => e.target.select()} />
      ))}
    </div>
  );
}
