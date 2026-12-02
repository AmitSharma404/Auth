import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";
import { useMyContext } from "../Pages/MyContext";
import api from "../utils/axiosInstance";

export const Login = () => {
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { refreshAuth } = useMyContext();
  const isRegistering = authMode === "register";

  const modeContent = {
    login: ["WELCOME BACK", "Sign in to Linkdrop", "Pick up right where you left off."],
    register: ["GET STARTED", "Create your account", "A few details and you're ready to share."],
    forgot: ["ACCOUNT RECOVERY", "Forgot your password?", "We'll email you a one-time reset code."],
    reset: ["ACCOUNT RECOVERY", "Choose a new password", "Enter the code from your email to continue."],
  }[authMode];
  const modeSwitch = {
    login: ["New to Linkdrop?", "Create an account", "register"],
    register: ["Already have an account?", "Sign in", "login"],
    forgot: ["Remembered your password?", "Sign in", "login"],
    reset: ["Need to use another email?", "Start over", "forgot"],
  }[authMode];
  const submitLabel = {
    login: "Sign in →",
    register: "Create account →",
    forgot: "Send reset code →",
    reset: "Update password →",
  }[authMode];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      if (authMode === "forgot") {
        const { data } = await api.post("/forgot-password", { email });
        if (!data.success) {
          toast.error(data.message || "We couldn't send a reset code.");
          return;
        }
        toast.success(data.message);
        setAuthMode("reset");
        return;
      }

      if (authMode === "reset") {
        const { data } = await api.post("/reset-password", {
          email,
          otp: resetOtp,
          newPassword,
        });
        if (!data.success) {
          toast.error(data.message || "We couldn't update your password.");
          return;
        }
        toast.success(data.message);
        await refreshAuth();
        setAuthMode("login");
        setPassword("");
        setResetOtp("");
        setNewPassword("");
        return;
      }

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

  const changeMode = (mode) => {
    setAuthMode(mode);
    setName("");
    setPassword("");
    setResetOtp("");
    setNewPassword("");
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
            <span className="auth-kicker">{modeContent[0]}</span>
            <h2>{modeContent[1]}</h2>
            <p>{modeContent[2]}</p>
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
                readOnly={authMode === "reset"}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            {(authMode === "login" || isRegistering) && (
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
            )}
            {authMode === "login" && (
              <button
                className="auth-forgot-button"
                type="button"
                onClick={() => changeMode("forgot")}
              >
                Forgot password?
              </button>
            )}
            {authMode === "reset" && (
              <>
                <label className="auth-field">
                  <span>Six-digit reset code</span>
                  <input
                    type="text"
                    name="otp"
                    placeholder="000000"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={resetOtp}
                    onChange={(event) => setResetOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    required
                  />
                </label>
                <label className="auth-field">
                  <span>New password</span>
                  <input
                    type="password"
                    name="newPassword"
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                  />
                </label>
              </>
            )}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Please wait..." : submitLabel}
            </button>
          </form>

          <p className="auth-switch">
            {modeSwitch[0]}
            <button
              type="button"
              onClick={() => changeMode(modeSwitch[2])}
            >
              {modeSwitch[1]}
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
