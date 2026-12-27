import { Construction } from "lucide-react";
export default function ComingSoon({ title }) {
  return (
    <div className="page-narrow center-col">
      <Construction size={28} />
      <h1 className="page-title">{title}</h1>
      <p className="muted">This section is part of a later milestone.</p>
    </div>
  );
}
