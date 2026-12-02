import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../utils/axiosInstance";

export const RedirectTorealUrl = () => {
  const { shortCode } = useParams();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isActive = true;

    const redirect = async () => {
      try {
        const response = await api.get(`/${shortCode}`);
        if (response.data.longUrl) {
          window.location.assign(response.data.longUrl);
          return;
        }
        if (isActive) setHasError(true);
      } catch {
        if (isActive) setHasError(true);
      }
    };

    redirect();
    return () => {
      isActive = false;
    };
  }, [shortCode]);

  return (
    <main className="redirect-page">
      <div className="redirect-card">
        <span className={`redirect-mark${hasError ? " redirect-mark-error" : ""}`} aria-hidden="true">
          {hasError ? "!" : "↗"}
        </span>
        <span className="auth-kicker">{hasError ? "LINK UNAVAILABLE" : "ONE MOMENT"}</span>
        <h1>{hasError ? "We couldn’t find that link." : "Taking you there..."}</h1>
        <p>
          {hasError
            ? "This short link may be incorrect or no longer available."
            : "Your destination is just a moment away."}
        </p>
        {hasError ? (
          <Link className="not-found-cta" to="/">Back to Linkdrop <span aria-hidden="true">→</span></Link>
        ) : (
          <span className="redirect-loader" role="status" aria-label="Loading destination" />
        )}
      </div>
    </main>
  );
};
