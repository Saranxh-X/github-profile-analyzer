import { useState } from "react";
import DeveloperInsights from "../components/DeveloperInsights.jsx";
import { getUserProfile, getUserRepos } from "../services/githubApi";
import LanguageChart from "../components/LanguageChart";
import "./../index.css";

function Dashboard() {
  // STATES
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // REPOSITORY PAGINATION
  const [visibleRepos, setVisibleRepos] = useState(10);
  const reposPerPage = 10;

  // SEARCH FUNCTION
  const handleSearch = async () => {
    if (!username.trim()) {
      setError("Please enter a GitHub username.");
      setUser(null);
      setRepos([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      setUser(null);
      setRepos([]);

      setVisibleRepos(10);

      const [profileData, repoData] = await Promise.all([
        getUserProfile(username.trim()),
        getUserRepos(username.trim()),
      ]);

      setUser(profileData);
      setRepos(repoData);

      console.log("Repositories fetched:", repoData);
    } catch (err) {
      console.error("Search error:", err);

      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // ENTER KEY SEARCH
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="dashboard">
      {/* NAVBAR */}

      <nav className="navbar">
        <div className="nav-brand">GitAnalyzer</div>

        <div className="nav-links">
          <a href="#overview">Overview</a>
          <a href="#repositories">Repositories</a>
          <a href="#languages">Languages</a>
        </div>

        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="github-link"
        >
          GitHub ↗
        </a>
      </nav>

      {/* HERO SECTION */}

      <section className="hero" id="overview">
        <div className="hero-content">
          <p className="hero-tag">GITHUB PROFILE ANALYZER</p>

          <h1>
            Decode your <span>GitHub universe.</span>
          </h1>

          {/* SEARCH BAR */}

          <div className="search-container">
            <span className="search-icon">⌕</span>

            <input
              type="text"
              placeholder="Enter GitHub username..."
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError("");
              }}
              onKeyDown={handleKeyDown}
            />

            <button onClick={handleSearch} disabled={loading}>
              {loading ? "Analyzing..." : "Analyze Profile ↗"}
            </button>
          </div>

          {error && <p className="error-message">{error}</p>}

          {loading && (
            <p className="loading-message">Fetching GitHub profile...</p>
          )}
        </div>
      </section>

      {/* PROFILE RESULT */}

      {user && (
        <section className="profile-result">
          <div className="profile-header">
            <img
              src={user.avatar_url}
              alt={`${user.login}'s avatar`}
              className="profile-avatar"
            />

            <div className="profile-info">
              <h2>{user.name || user.login}</h2>

              <p className="profile-username">@{user.login}</p>

              <p>{user.bio || "No bio available."}</p>

              <a
                href={user.html_url}
                target="_blank"
                rel="noreferrer"
                className="profile-link"
              >
                View GitHub Profile ↗
              </a>
            </div>
          </div>

          {/* PROFILE STATS */}

          <div className="profile-stats">
            <div className="stat-card">
              <h3>{repos.length}</h3>
              <p>Public Repositories</p>
            </div>

            <div className="stat-card">
              <h3>{user.followers}</h3>
              <p>Followers</p>
            </div>

            <div className="stat-card">
              <h3>{user.following}</h3>
              <p>Following</p>
            </div>
          </div>

          {/* PROFILE DETAILS */}

          <div className="profile-details">
            <p>
              <strong>Location:</strong> {user.location || "Not specified"}
            </p>

            <p>
              <strong>Company:</strong> {user.company || "Not specified"}
            </p>

            <p>
              <strong>Blog:</strong>{" "}
              {user.blog ? (
                <a
                  href={
                    user.blog.startsWith("http")
                      ? user.blog
                      : `https://${user.blog}`
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  {user.blog}
                </a>
              ) : (
                "Not specified"
              )}
            </p>

            <p>
              <strong>GitHub Member Since:</strong>{" "}
              {new Date(user.created_at).toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </section>
      )}

      {/* REPOSITORIES SECTION */}

      {user && (
        <section className="repositories-section" id="repositories">
          <div className="section-heading">
            <p className="section-tag">YOUR PROJECTS</p>

            <h2>Repositories</h2>

            <p>Explore all your public GitHub repositories.</p>
          </div>

          {/* REPOSITORY GRID */}

          <div className="repo-grid">
            {repos.slice(0, visibleRepos).map((repo) => (
              <div className="repo-card" key={repo.id}>
                <div className="repo-card-header">
                  <h3>{repo.name}</h3>

                  <span>{repo.private ? "Private" : "Public"}</span>
                </div>

                <p className="repo-description">
                  {repo.description || "No description available."}
                </p>

                <div className="repo-details">
                  <span>● {repo.language || "Other"}</span>

                  <span>★ {repo.stargazers_count}</span>

                  <span>⑂ {repo.forks_count}</span>
                </div>

                <a href={repo.html_url} target="_blank" rel="noreferrer">
                  View Repository ↗
                </a>
              </div>
            ))}
          </div>

          {/* LOAD MORE BUTTON */}

          {visibleRepos < repos.length && (
            <div className="load-more-container">
              <button
                className="load-more-btn"
                onClick={() => {
                  setVisibleRepos((prev) => prev + reposPerPage);
                }}
              >
                Load More Repositories ↓
              </button>
            </div>
          )}

          {/* END OF REPOSITORIES */}

          {repos.length > 0 && (
            <p className="repo-count">
              Showing {Math.min(visibleRepos, repos.length)} of {repos.length}{" "}
              repositories
            </p>
          )}

          {repos.length === 0 && (
            <p className="no-repos">No public repositories found.</p>
          )}
        </section>
      )}

      {/* LANGUAGE DISTRIBUTION */}

      {user && <LanguageChart username={user.login} />}
      {user && <DeveloperInsights username={user.login} repos={repos} />}
      {/* DASHBOARD PREVIEW */}

      {!user && (
        <section className="dashboard-preview">
          <div className="preview-heading">
            <p className="section-tag">WHAT YOU CAN EXPLORE</p>

            <h2>Your GitHub, broken down.</h2>

            <p>
              Everything you need to understand your developer profile in one
              place.
            </p>
          </div>

          <div className="preview-grid">
            <div className="preview-card">
              <span className="card-number">01</span>

              <h3>Profile Overview</h3>

              <p>
                Get a detailed overview of your GitHub profile and developer
                statistics.
              </p>
            </div>

            <div className="preview-card">
              <span className="card-number">02</span>

              <h3>Repository Analytics</h3>

              <p>
                Explore repositories, stars, forks, and your most popular
                projects.
              </p>
            </div>

            <div className="preview-card">
              <span className="card-number">03</span>

              <h3>Language Distribution</h3>

              <p>
                Discover which programming languages you use across your
                repositories.
              </p>
            </div>

            <div className="preview-card">
              <span className="card-number">04</span>

              <h3>Developer Insights</h3>

              <p>
                Understand your coding patterns through meaningful GitHub data
                and insights.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}

      <footer className="footer">
        <p>GitAnalyzer © 2026</p>

        <p>Built to decode your developer journey.</p>
      </footer>
    </div>
  );
}

export default Dashboard;
