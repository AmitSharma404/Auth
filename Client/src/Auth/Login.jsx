import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";
import { useMyContext } from "../Pages/MyContext";
import api from "../utils/axiosInstance";

export const Login = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { refreshAuth } = useMyContext();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const endpoint = isRegistering ? "/register" : "/login";
      const payload = isRegistering ? { name, email, password } : { email, password };
      const { data } = await api.post(endpoint, payload);

      if (!data.success) {
        toast.error(data.message || "We couldn't sign you in. Please try again.");
        return;
      }

      toast.success(data.message || (isRegistering ? "Account created." : "Welcome back."));
      await refreshAuth();
      navigate("/");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "We couldn't reach the server. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsRegistering((current) => !current);
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <main className="auth-page">
      <Toaster position="top-right" theme="dark" richColors />
      <Link className="brand auth-brand" to="/" aria-label="Linkdrop home">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M10 13.5a4.5 4.5 0 0 0 6.36 0l2.12-2.12a4.5 4.5 0 0 0-6.36-6.36L10.9 6.24" />
            <path d="M14 10.5a4.5 4.5 0 0 0-6.36 0l-2.12 2.12a4.5 4.5 0 0 0 6.36 6.36l1.22-1.22" />
          </svg>
        </span>
        <span>linkdrop</span>
      </Link>

      <section className="auth-layout">
        <div className="auth-story">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            Less link. More impact.
          </div>
          <h1>
            Good things
            <br />
            <span>are worth sharing.</span>
          </h1>
          <p>Make every link feel a little more like yours.</p>
          <div className="auth-decoration" aria-hidden="true">
            <span className="auth-decoration-line" />
            <span className="auth-decoration-link">linkdrop / your-next-big-thing</span>
            <span className="auth-decoration-orbit">↗</span>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="auth-kicker">{isRegistering ? "GET STARTED" : "WELCOME BACK"}</span>
            <h2>{isRegistering ? "Create your account" : "Sign in to Linkdrop"}</h2>
            <p>
              {isRegistering
                ? "A few details and you're ready to share."
                : "Pick up right where you left off."}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegistering && (
              <label className="auth-field">
                <span>Your name</span>
                <input
                  type="text"
                  name="name"
                  placeholder="Amit Sharma"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>
            )}
            <label className="auth-field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                autoComplete={isRegistering ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Please wait..."
                : isRegistering
                  ? "Create account →"
                  : "Sign in →"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegistering ? "Already have an account?" : "New to Linkdrop?"}
            <button type="button" onClick={toggleMode}>
              {isRegistering ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
      </section>

      <footer className="auth-footer">
        <span>Short links. Less noise.</span>
        <Link to="/">Back to Linkdrop</Link>
      </footer>
    </main>
  );
};
