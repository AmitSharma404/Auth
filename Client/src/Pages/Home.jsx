import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Dashboard from "../Components/Dashboard";
import ShortUrl from "../Components/ShortUrl";
import { useMyContext } from "./MyContext";

export const Home = () => {
  const { user, isAuthLoading, authError, signOut } = useMyContext();
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError("");
    try {
      await signOut();
      navigate("/login");
    } catch (error) {
      setSignOutError(error.response?.data?.message || error.message || "Unable to sign out.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="app-shell">
    <header className="topbar">
      <Link className="brand" to="/" aria-label="Linkdrop home">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M10 13.5a4.5 4.5 0 0 0 6.36 0l2.12-2.12a4.5 4.5 0 0 0-6.36-6.36L10.9 6.24" />
            <path d="M14 10.5a4.5 4.5 0 0 0-6.36 0l-2.12 2.12a4.5 4.5 0 0 0 6.36 6.36l1.22-1.22" />
          </svg>
        </span>
        <span>linkdrop</span>
      </Link>

      <nav className="topbar-nav" aria-label="Main navigation">
        <a className="nav-link" href="#how-it-works">How it works</a>
        {isAuthLoading ? (
          <span className="nav-link" role="status">Checking session...</span>
        ) : user ? (
          <>
            {user.role === "admin" && <Link className="nav-link" to="/admin">Admin</Link>}
            <span className="nav-link user-greeting">Hi, {user.name}</span>
            <button
              className="nav-logout"
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? "Signing out..." : "Sign out"}
            </button>
          </>
        ) : (
          <>
            <Link className="nav-link" to="/login">Log in</Link>
            <Link className="nav-cta" to="/login">
              Get started <span aria-hidden="true">↗</span>
            </Link>
          </>
        )}
      </nav>
    </header>

    <main>
      {(authError || signOutError) && (
        <p className="auth-error-banner" role="alert">{signOutError || authError}</p>
      )}
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            A better way to share
          </div>
          <h1>
            Big links.
            <br />
            <span>Small footprint.</span>
          </h1>
          <p className="hero-description">
            Turn long, messy URLs into clean links people actually want to click.
            Simple to make, effortless to share.
          </p>
        </div>

        <aside className="link-preview" aria-label="Example of a shortened link">
          <div className="preview-heading">
            <div>
              <span className="preview-label">LINK PREVIEW</span>
              <h2>Shorter looks good on you.</h2>
            </div>
            <span className="preview-icon" aria-hidden="true">↗</span>
          </div>
          <div className="preview-flow">
            <div className="preview-url">
              <span className="preview-url-icon" aria-hidden="true">↗</span>
              <div>
                <span>YOUR ORIGINAL LINK</span>
                <strong>example.com/a-really-long-link</strong>
              </div>
            </div>
            <div className="preview-connector" aria-hidden="true">
              <span />
            </div>
            <div className="preview-url preview-url-short">
              <span className="preview-url-icon" aria-hidden="true">⌁</span>
              <div>
                <span>READY TO SHARE</span>
                <strong>linkdrop / your-link</strong>
              </div>
              <span className="preview-check" aria-label="Ready">✓</span>
            </div>
          </div>
          <div className="preview-footer">
            <span className="live-dot" />
            Clean links, in a couple of clicks
          </div>
        </aside>
      </section>

      <section className="shortener-section" aria-labelledby="shortener-heading">
        <div className="shortener-intro">
          <div className="section-icon" aria-hidden="true">↘</div>
          <div>
            <h2 id="shortener-heading">Make your link shorter</h2>
            <p>Paste a destination URL below to get started.</p>
          </div>
        </div>
        <ShortUrl onShortened={() => setDashboardRefreshKey((key) => key + 1)} />
        {!isAuthLoading && !user && (
          <p className="dashboard-signin-note">
            Sign in to save your links and see their performance. <Link to="/login">Sign in</Link>
          </p>
        )}
      </section>

      {user && <Dashboard refreshKey={dashboardRefreshKey} />}

      <section className="feature-strip" id="how-it-works" aria-label="Why use Linkdrop">
        <div className="feature-item">
          <span className="feature-icon" aria-hidden="true">✦</span>
          <div>
            <h3>Easy to remember</h3>
            <p>Neat, share-ready links without the clutter.</p>
          </div>
        </div>
        <span className="feature-divider" aria-hidden="true" />
        <div className="feature-item">
          <span className="feature-icon feature-icon-green" aria-hidden="true">✓</span>
          <div>
            <h3>Ready in seconds</h3>
            <p>Paste your URL, shorten it, and you’re done.</p>
          </div>
        </div>
        <span className="feature-divider" aria-hidden="true" />
        <div className="feature-item">
          <span className="feature-icon feature-icon-purple" aria-hidden="true">↗</span>
          <div>
            <h3>Made for sharing</h3>
            <p>Copy your new link and share it anywhere.</p>
          </div>
        </div>
      </section>
    </main>

    <footer className="site-footer">
      <Link className="footer-brand" to="/">linkdrop</Link>
      <span>Short links. Less noise.</span>
      <a href="#top" onClick={(event) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}>Back to top ↑</a>
    </footer>
  </div>
  );
};
