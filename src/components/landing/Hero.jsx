import { ArrowRight, Globe, MessageSquare, PlusCircle } from "lucide-react";
import Button from "../ui/Button";
import ImageCover from "../ui/ImageCover";
import { heroCards, heroPortfolio, trustPoints } from "../../data/landingData";

const trustIcons = { globe: Globe, message: MessageSquare, plus: PlusCircle };

export function Badges({ items }) {
  return (
    <div className="badges">
      {items.map((b, i) => (
        <span key={b} className={`badge ${i === 0 ? `badge-${b.toLowerCase()}` : ""}`}>{b}</span>
      ))}
    </div>
  );
}

export default function Hero() {
  return (
    <section className="hero container">
      <div className="hero-copy">
        <p className="eyebrow">Global Student Skills &amp; Portfolio Network</p>
        <h1>Everyone knows something. Find who can teach it.</h1>
        <p className="hero-lead">
          Discover peer-led bootcamps, private mentorship, and specialized workshops from students
          across universities worldwide. Publish what you teach, showcase your portfolio, and
          connect directly—no skill-swapping required.
        </p>
        <div className="hero-cta">
          <Button href="#opportunities">Explore Skills <ArrowRight size={16} /></Button>
          <Button to="/signup" variant="secondary">Create Your Account</Button>
        </div>
        <ul className="trust">
          {trustPoints.map((t) => {
            const Icon = trustIcons[t.icon];
            return <li key={t.text}><Icon size={14} /> {t.text}</li>;
          })}
        </ul>
      </div>

      <div className="hero-visual">
        {heroCards.map((c, i) => (
          <article key={c.title} className="card card-hover mini-card">
            <ImageCover src={c.image} alt={c.title} tone={i} />
            <div className="card-body">
              <Badges items={c.badges} />
              <h3>{c.title}</h3>
              <p className="muted small">{c.meta}</p>
            </div>
          </article>
        ))}
        <div className="card hero-person">
          <div className="avatar avatar-sm">{heroPortfolio.avatar ? <img src={heroPortfolio.avatar} alt="" /> : "ML"}</div>
          <div className="hero-person-text">
            <strong>{heroPortfolio.name}</strong>
            <span className="muted small">{heroPortfolio.meta}</span>
          </div>
          <Button to="/signin" variant="secondary" size="sm">View Portfolio</Button>
        </div>
      </div>
    </section>
  );
}
