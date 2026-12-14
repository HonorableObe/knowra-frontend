import Logo from "../ui/Logo";

export default function AuthLayout({ title, subtitle, icon, children, footer }) {
  return (
    <main className="auth-page">
      <div className="auth-shell">
        <Logo />
        <section className="auth-card">
          {icon && <div className="auth-icon">{icon}</div>}
          <header className="auth-head">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </header>
          {children}
        </section>
        {footer && <p className="auth-footer">{footer}</p>}
      </div>
    </main>
  );
}
