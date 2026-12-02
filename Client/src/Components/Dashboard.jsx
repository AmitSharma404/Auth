import { useCallback, useEffect, useState } from "react";
import api from "../utils/axiosInstance";

const formatDate = (date) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
};

const getDomain = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
};

const Dashboard = ({ refreshKey }) => {
  const [stats, setStats] = useState(null);
  const [topLinks, setTopLinks] = useState([]);
  const [links, setLinks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const { data } = await api.get("/stats");
      setStats(data.stats);
      setTopLinks(data.topLinks ?? []);
      setLinks(data.links ?? []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Couldn't load your link stats. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshKey]);

  const maxClicks = Math.max(1, ...topLinks.map((link) => link.clickCount));

  return (
    <section className="dashboard-section" aria-labelledby="dashboard-heading">
      <header className="dashboard-heading">
        <div>
          <span className="dashboard-kicker">YOUR WORKSPACE</span>
          <h2 id="dashboard-heading">Link performance</h2>
          <p>See how your links are doing, all in one place.</p>
        </div>
        <button
          className="dashboard-refresh"
          type="button"
          onClick={loadStats}
          disabled={isLoading}
          aria-label="Refresh dashboard stats"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20 7v5h-5M4 17v-5h5" />
            <path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2" />
          </svg>
          Refresh
        </button>
      </header>

      {error && (
        <div className="dashboard-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadStats}>Try again</button>
        </div>
      )}

      <div className="dashboard-stats">
        <article className="stat-card">
          <span className="stat-icon stat-icon-lime" aria-hidden="true">↗</span>
          <span className="stat-label">Total links</span>
          <strong>{isLoading ? "—" : stats?.totalLinks ?? 0}</strong>
          <span className="stat-caption">Links created by you</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-purple" aria-hidden="true">⌁</span>
          <span className="stat-label">Total clicks</span>
          <strong>{isLoading ? "—" : stats?.totalClicks ?? 0}</strong>
          <span className="stat-caption">Visits across your links</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-blue" aria-hidden="true">⌁</span>
          <span className="stat-label">Average clicks</span>
          <strong>{isLoading ? "—" : stats?.averageClicks ?? 0}</strong>
          <span className="stat-caption">Clicks per link</span>
        </article>
      </div>

      {stats?.topLink && !isLoading && (
        <article className="top-link-card">
          <div className="top-link-symbol" aria-hidden="true">✦</div>
          <div className="top-link-copy">
            <span className="dashboard-kicker">TOP PERFORMING LINK</span>
            <a href={stats.topLink.shortUrl} target="_blank" rel="noreferrer">
              /{stats.topLink.shortCode}
            </a>
            <span className="top-link-destination">{getDomain(stats.topLink.longUrl)}</span>
          </div>
          <div className="top-link-clicks">
            <strong>{stats.topLink.clickCount}</strong>
            <span>clicks</span>
          </div>
        </article>
      )}

      <section className="click-chart" aria-labelledby="click-chart-heading">
        <div className="click-chart-heading">
          <div>
            <h3 id="click-chart-heading">Clicks by link</h3>
            <p>Top links by all-time clicks</p>
          </div>
          {!isLoading && topLinks.length > 0 && (
            <span className="chart-period">ALL TIME</span>
          )}
        </div>
        {isLoading && topLinks.length === 0 ? (
          <div className="chart-empty">Loading click activity...</div>
        ) : topLinks.length === 0 ? (
          <div className="chart-empty">
            {error ? "Click activity couldn't be loaded." : "Your click graph will appear after you create a link."}
          </div>
        ) : (
          <div className="click-bars">
            {topLinks.map((link) => {
              const barWidth = (link.clickCount / maxClicks) * 100;
              return (
                <div className="click-bar-row" key={link._id}>
                  <a
                    className="click-bar-label"
                    href={link.shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    title={link.longUrl}
                  >
                    <strong>/{link.shortCode}</strong>
                    <span>{getDomain(link.longUrl)}</span>
                  </a>
                  <div
                    className="click-bar-track"
                    role="progressbar"
                    aria-label={`Clicks for /${link.shortCode}`}
                    aria-valuemin={0}
                    aria-valuemax={maxClicks}
                    aria-valuenow={link.clickCount}
                  >
                    <span style={{ width: `${barWidth}%` }} />
                  </div>
                  <strong className="click-bar-value">{link.clickCount}</strong>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="links-panel">
        <div className="links-panel-heading">
          <div>
            <h3>Your links</h3>
            <p>
              {isLoading
                ? "Loading your links..."
                : stats?.totalLinks > links.length
                  ? `Showing the latest ${links.length} of ${stats.totalLinks} links`
                  : `${links.length} ${links.length === 1 ? "link" : "links"} total`}
            </p>
          </div>
        </div>

        {isLoading && links.length === 0 ? (
          <div className="links-empty">Loading your link activity...</div>
        ) : !isLoading && links.length === 0 ? (
          <div className="links-empty">
            <span aria-hidden="true">↗</span>
            <strong>Your first link is one paste away.</strong>
            <p>Shorten a URL above and it will show up here.</p>
          </div>
        ) : (
          <div className="links-table-wrap">
            <table className="links-table">
              <thead>
                <tr>
                  <th scope="col">Short link</th>
                  <th scope="col">Destination</th>
                  <th scope="col">Clicks</th>
                  <th scope="col">Created</th>
                </tr>
              </thead>
              <tbody>
                {links.map((link) => (
                  <tr key={link._id}>
                    <td>
                      <a className="table-short-link" href={link.shortUrl} target="_blank" rel="noreferrer">
                        <span className="table-link-mark" aria-hidden="true">↗</span>
                        /{link.shortCode}
                      </a>
                    </td>
                    <td>
                      <span className="table-destination" title={link.longUrl}>
                        {getDomain(link.longUrl)}
                      </span>
                    </td>
                    <td><span className="table-click-count">{link.clickCount}</span></td>
                    <td className="table-date">{formatDate(link.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default Dashboard;
