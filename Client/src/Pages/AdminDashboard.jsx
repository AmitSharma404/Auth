import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../utils/axiosInstance";
import { useMyContext } from "./MyContext";

const formatNumber = (value) => new Intl.NumberFormat().format(value ?? 0);

const formatDate = (value) => {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
};

const getDomain = (value) => {
  try {
    return new URL(value).hostname;
  } catch {
    return value;
  }
};

const Pagination = ({ data, onPageChange, disabled }) => (
  <div className="admin-pagination">
    <span>
      Page {data.page} of {Math.max(data.totalPages, 1)} · {formatNumber(data.total)} total
    </span>
    <div>
      <button
        type="button"
        onClick={() => onPageChange(data.page - 1)}
        disabled={disabled || data.page <= 1}
      >
        Previous
      </button>
      <button
        type="button"
        onClick={() => onPageChange(data.page + 1)}
        disabled={disabled || data.page >= data.totalPages}
      >
        Next
      </button>
    </div>
  </div>
);

const AdminDashboardContent = ({ user }) => {
  const { signOut } = useMyContext();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [links, setLinks] = useState([]);
  const [usersPagination, setUsersPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [linksPagination, setLinksPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [usersPage, setUsersPage] = useState(1);
  const [linksPage, setLinksPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [overviewResponse, usersResponse, linksResponse] = await Promise.all([
        api.get("/admin/overview"),
        api.get(`/admin/users?page=${usersPage}`),
        api.get(`/admin/links?page=${linksPage}`),
      ]);
      setOverview(overviewResponse.data.overview);
      setUsers(usersResponse.data.users);
      setUsersPagination(usersResponse.data.pagination);
      setLinks(linksResponse.data.links);
      setLinksPagination(linksResponse.data.pagination);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Couldn't load the admin dashboard. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [linksPage, usersPage]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      navigate("/login");
    } catch (signOutError) {
      setError(signOutError.response?.data?.message || "Unable to sign out.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <Link className="brand" to="/" aria-label="Linkdrop home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M10 13.5a4.5 4.5 0 0 0 6.36 0l2.12-2.12a4.5 4.5 0 0 0-6.36-6.36L10.9 6.24" />
              <path d="M14 10.5a4.5 4.5 0 0 0-6.36 0l-2.12 2.12a4.5 4.5 0 0 0 6.36 6.36l1.22-1.22" />
            </svg>
          </span>
          <span>linkdrop</span>
        </Link>
        <nav className="admin-nav" aria-label="Admin navigation">
          <span className="admin-badge">ADMIN</span>
          <span className="admin-account">{user.name}</span>
          <button type="button" onClick={handleSignOut} disabled={isSigningOut}>
            {isSigningOut ? "Signing out..." : "Sign out"}
          </button>
        </nav>
      </header>

      <section className="admin-page-heading">
        <div>
          <span className="dashboard-kicker">SYSTEM OVERVIEW</span>
          <h1>Admin dashboard</h1>
          <p>Monitor accounts and shortened links across Linkdrop.</p>
        </div>
        <button
          className="dashboard-refresh"
          type="button"
          onClick={loadDashboard}
          disabled={isLoading}
        >
          <span aria-hidden="true">↻</span> Refresh data
        </button>
      </section>

      {error && (
        <div className="dashboard-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadDashboard}>Try again</button>
        </div>
      )}

      <section className="admin-overview" aria-label="System statistics">
        <article className="admin-stat-card">
          <span className="admin-stat-label">Total users</span>
          <strong>{overview ? formatNumber(overview.totalUsers) : "—"}</strong>
          <span className="admin-stat-note">Registered accounts</span>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-label">Total links</span>
          <strong>{overview ? formatNumber(overview.totalLinks) : "—"}</strong>
          <span className="admin-stat-note">Short URLs in the system</span>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-label">New users · 7 days</span>
          <strong>{overview ? formatNumber(overview.newUsersThisWeek) : "—"}</strong>
          <span className="admin-stat-note">Recently registered</span>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-label">New links · 7 days</span>
          <strong>{overview ? formatNumber(overview.newLinksThisWeek) : "—"}</strong>
          <span className="admin-stat-note">Recently shortened</span>
        </article>
      </section>

      <section className="admin-panel" aria-labelledby="admin-users-heading">
        <div className="admin-panel-heading">
          <div>
            <h2 id="admin-users-heading">Users</h2>
            <p>Account details and registration dates.</p>
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((account) => (
                <tr key={account._id}>
                  <td className="admin-user-name">{account.name}</td>
                  <td>{account.email}</td>
                  <td>
                    <span className={`admin-role${account.role === "admin" ? " admin-role-active" : ""}`}>
                      {account.role || "user"}
                    </span>
                  </td>
                  <td>{formatDate(account.createdAt)}</td>
                </tr>
              ))}
              {!isLoading && !error && users.length === 0 && (
                <tr><td className="admin-empty-cell" colSpan="4">No accounts found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {overview && !error && (
          <Pagination data={usersPagination} onPageChange={setUsersPage} disabled={isLoading} />
        )}
      </section>

      <section className="admin-panel" aria-labelledby="admin-links-heading">
        <div className="admin-panel-heading">
          <div>
            <h2 id="admin-links-heading">Shortened links</h2>
            <p>All links, including links not associated with an account.</p>
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-links-table">
            <thead>
              <tr>
                <th scope="col">Short link</th>
                <th scope="col">Destination</th>
                <th scope="col">Owner</th>
                <th scope="col">Created</th>
              </tr>
            </thead>
            <tbody>
              {links.map((link) => (
                <tr key={link._id}>
                  <td>
                    <a className="admin-short-link" href={link.shortUrl} target="_blank" rel="noreferrer">
                      /{link.shortCode}
                    </a>
                  </td>
                  <td><span className="admin-destination" title={link.longUrl}>{getDomain(link.longUrl)}</span></td>
                  <td>
                    {link.userId
                      ? <span title={link.userId.email}>{link.userId.name}</span>
                      : <span className="admin-anonymous">Guest link</span>}
                  </td>
                  <td>{formatDate(link.createdAt)}</td>
                </tr>
              ))}
              {!isLoading && !error && links.length === 0 && (
                <tr><td className="admin-empty-cell" colSpan="4">No shortened links found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {overview && !error && (
          <Pagination data={linksPagination} onPageChange={setLinksPage} disabled={isLoading} />
        )}
      </section>
    </main>
  );
};

export const AdminDashboard = () => {
  const { user, isAuthLoading } = useMyContext();

  if (isAuthLoading) {
    return <main className="admin-access-state" role="status">Checking admin access...</main>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== "admin") {
    return (
      <main className="admin-access-state">
        <span className="admin-badge">RESTRICTED</span>
        <h1>Admin access required</h1>
        <p>Your account doesn't have permission to view this dashboard.</p>
        <Link className="not-found-cta" to="/">Back to Linkdrop <span aria-hidden="true">→</span></Link>
      </main>
    );
  }

  return <AdminDashboardContent user={user} />;
};
