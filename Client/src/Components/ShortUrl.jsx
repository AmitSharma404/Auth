import { useState } from "react";
import { Toaster, toast } from "sonner";
import api from "../utils/axiosInstance";

const ShortUrl = ({ onShortened }) => {
  const [input, setInput] = useState("");
  const [link, setLink] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sendUrl = async (event) => {
    event.preventDefault();
    const trimmedInput = input.trim();

    if (!trimmedInput) {
      toast.error("Enter a URL to get started.");
      return;
    }

    let destination;
    try {
      destination = new URL(trimmedInput);
    } catch {
      toast.error("That doesn't look like a valid URL. Include https:// or http://.");
      return;
    }

    if (!["http:", "https:"].includes(destination.protocol)) {
      toast.error("Only web links using http:// or https:// can be shortened.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post("/", { longUrl: trimmedInput });
      const { shortUrl, message, success } = response.data;

      if (!shortUrl) {
        throw new Error(message || "We couldn't create your short link. Please try again.");
      }

      setLink(shortUrl);
      onShortened?.();
      if (success) {
        toast.success("Your short link is ready.");
      } else {
        toast(message || "This link already has a short URL.");
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong while shortening your link.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied to clipboard.");
    } catch {
      toast.error("Couldn't copy the link. You can select and copy it instead.");
    }
  };

  return (
    <div className="shortener-widget">
      <Toaster position="top-right" theme="dark" richColors />
      <form className="shortener-form" onSubmit={sendUrl}>
        <label className="url-input-wrap">
          <span className="url-input-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M10 13.5a4.5 4.5 0 0 0 6.36 0l2.12-2.12a4.5 4.5 0 0 0-6.36-6.36L10.9 6.24" />
              <path d="M14 10.5a4.5 4.5 0 0 0-6.36 0l-2.12 2.12a4.5 4.5 0 0 0 6.36 6.36l1.22-1.22" />
            </svg>
          </span>
          <input
            type="url"
            name="longUrl"
            placeholder="https://your-very-long-link.com/..."
            aria-label="URL to shorten"
            autoComplete="url"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            required
          />
          <span className="input-hint">https://</span>
        </label>
        <button className="shorten-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="button-spinner" aria-hidden="true" />
              Creating link
            </>
          ) : (
            <>
              Shorten link <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </form>

      <p className="privacy-note">
        <span aria-hidden="true">✦</span> Your original URL stays exactly where it is.
      </p>

      {link && (
        <div className="short-link-result" aria-live="polite">
          <div className="result-copy">
            <span className="result-check" aria-hidden="true">✓</span>
            <div className="result-details">
              <span className="result-label">YOUR SHORT LINK</span>
              <a href={link} target="_blank" rel="noreferrer">{link}</a>
            </div>
          </div>
          <button className="copy-button" type="button" onClick={copyLink}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
            </svg>
            Copy link
          </button>
        </div>
      )}
    </div>
  );
};

export default ShortUrl;
