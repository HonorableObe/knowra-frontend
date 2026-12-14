import { Contact, Megaphone, MessagesSquare, Search, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import ImageCover from "../ui/ImageCover";
import { Badges } from "./Hero";
import { benefits, categories, howItWorks, listings, portfolios } from "../../data/landingData";

const howIcons = { contact: Contact, megaphone: Megaphone, search: Search, messages: MessagesSquare };

export function HowItWorks() {
  return (
    <section id="how" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>How Knowra works</h2>
            <p>Independent skill publishing and direct conversation—without mandatory exchanges or middlemen.</p>
          </div>
        </div>
        <div className="grid grid-4">
          {howItWorks.map((s) => {
            const Icon = howIcons[s.icon];
            return (
              <article key={s.title} className="card card-pad">
                <Icon size={20} className="card-icon" />
                <h3 className="card-title">{s.title}</h3>
                <p className="muted">{s.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Categories() {
  return (
    <section id="categories" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>Explore skill categories</h2>
            <p>Starting points for discovery—publishers can always introduce brand-new custom skills.</p>
          </div>
          <Link to="/signin" className="link-accent">Browse all listings</Link>
        </div>
        <div className="chips">
          {categories.map((c) => <Link key={c} to="/signin" className="chip">{c}</Link>)}
          <Link to="/signup" className="chip chip-accent">+ Custom &amp; Emerging Skills</Link>
        </div>
      </div>
    </section>
  );
}

export function Opportunities() {
  return (
    <section id="opportunities" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>Featured learning opportunities</h2>
            <p>Published directly by students and independent mentors.</p>
          </div>
        </div>
        <div className="grid grid-4">
          {listings.map((l, i) => (
            <article key={l.title} className="card card-hover listing">
              <ImageCover src={l.image} alt={l.title} tone={i} />
              <div className="card-body">
                <Badges items={l.badges} />
                <h3>{l.title}</h3>
                <p className="muted small">{l.meta}</p>
              </div>
              <div className="listing-foot">
                <span className="muted small">{l.author}</span>
                <Link to="/signin" className="link-accent">View Details</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const initials = (n) => n.split(" ").map((p) => p[0]).slice(0, 2).join("");

export function Portfolios() {
  return (
    <section id="portfolios" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>Featured student portfolios</h2>
            <p>Shareable professional profiles built for clients, collaborators, and learners.</p>
          </div>
        </div>
        <div className="grid grid-3">
          {portfolios.map((p) => (
            <article key={p.name} className="card card-hover card-pad portfolio">
              <div className="portfolio-head">
                <div className="avatar">{p.avatar ? <img src={p.avatar} alt="" /> : initials(p.name)}</div>
                <div>
                  <h3 className="card-title">{p.name}</h3>
                  <p className="muted small">{p.school}</p>
                </div>
              </div>
              <p className="muted">{p.bio}</p>
              <div className="tags">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
              <Button to="/signin" variant="secondary" block>View Profile</Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className="section">
      <div className="container cta">
        <div>
          <h2>Built for students who teach, learn, and build</h2>
          <ul className="benefits">
            {benefits.map((b) => <li key={b}><CheckCircle2 size={16} /> {b}</li>)}
          </ul>
        </div>
        <div className="cta-card">
          <h3>Ready to publish your first skill or portfolio?</h3>
          <p>Create a free student profile in under two minutes and connect with peers across institutions.</p>
          <Button to="/signup">Create Free Account</Button>
        </div>
      </div>
    </section>
  );
}
