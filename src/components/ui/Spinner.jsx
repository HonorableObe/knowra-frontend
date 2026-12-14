import { Loader2 } from "lucide-react";

export default function Spinner({ full = false, size = 18 }) {
  const icon = <Loader2 size={size} className="spin" aria-label="Loading" />;
  return full ? <div className="spinner-full">{icon}</div> : icon;
}
