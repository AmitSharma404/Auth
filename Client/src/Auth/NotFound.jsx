import { Link } from "react-router-dom";

export const NotFound = () => (
  <main className="not-found-page">
    <Link className="brand" to="/" aria-label="Linkdrop home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M10 13.5a4.5 4.5 0 0 0 6.36 0l2.12-2.12a4.5 4.5 0 0 0-6.36-6.36L10.9 6.24" />
          <path d="M14 10.5a4.5 4.5 0 0 0-6.36 0l-2.12 2.12a4.5 4.5 0 0 0 6.36 6.36l1.22-1.22" />
        </svg>
      </span>
      <span>linkdrop</span>
    </Link>
    <section className="not-found-content">
      <span className="not-found-code">404</span>
      <div className="eyebrow">
        <span className="eyebrow-dot" />
        WRONG TURN
      </div>
      <h1>This link went nowhere.</h1>
      <p>The page you’re looking for may have moved or doesn’t exist.</p>
      <Link className="not-found-cta" to="/">
        Back to home <span aria-hidden="true">→</span>
      </Link>
    </section>
  </main>
);
