import { useEffect, useState } from "react";
import { getUserLanguages } from "../services/githubApi";

function DeveloperInsights({ username, repos = [] }) {
  const [languages, setLanguages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH LANGUAGE DATA
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getUserLanguages(username);
        setLanguages(data);
      } catch (err) {
        console.error("Language insights error:", err);
        setError("Unable to fetch language statistics.");
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      fetchLanguages();
    }
  }, [username]);

  // LANGUAGE CALCULATIONS
  const languageEntries = Object.entries(languages);

  const totalBytes = languageEntries.reduce(
    (total, [, bytes]) => total + bytes,
    0,
  );

  const sortedLanguages = [...languageEntries].sort((a, b) => b[1] - a[1]);

  const primaryLanguage = sortedLanguages[0];

  const primaryPercentage =
    totalBytes && primaryLanguage
      ? ((primaryLanguage[1] / totalBytes) * 100).toFixed(1)
      : 0;

  // REPOSITORY QUALITY CALCULATIONS
  const totalRepos = repos.length;

  const totalStars = repos.reduce(
    (total, repo) => total + (repo.stargazers_count || 0),
    0,
  );

  const totalForks = repos.reduce(
    (total, repo) => total + (repo.forks_count || 0),
    0,
  );

  const averageStars = totalRepos ? (totalStars / totalRepos).toFixed(1) : 0;

  // MOST POPULAR PROJECTS

  const topRepositories = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 3);

  const mostForkedRepo = [...repos].sort(
    (a, b) => b.forks_count - a.forks_count,
  )[0];

  const recentlyUpdatedRepos = [...repos]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 3);

  return (
    <section className="developer-insights" id="insights">
      {/* SECTION HEADING */}
      <div className="section-heading">
        <p className="section-tag">DEVELOPER ANALYTICS</p>
        <h2>Developer Insights</h2>
        <p>A deeper look into your coding journey.</p>
      </div>

      {/* 1. PROGRAMMING LANGUAGE PERSONALITY */}
      <div className="insight-card">
        <h3>Programming Language Personality</h3>

        {loading ? (
          <p>Analyzing your coding languages...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : primaryLanguage ? (
          <div className="language-personality">
            <h2>{primaryLanguage[0]}</h2>

            <p className="insight-label">Your Primary Programming Language</p>

            <div className="personality-stats">
              <div>
                <h2>{languageEntries.length}</h2>
                <p>Languages Used</p>
              </div>

              <div>
                <h2>{primaryPercentage}%</h2>
                <p>Primary Language Usage</p>
              </div>
            </div>

            <p className="personality-description">
              Your most-used programming language is{" "}
              <strong>{primaryLanguage[0]}</strong>, accounting for{" "}
              {primaryPercentage}% of your detected code.
            </p>
          </div>
        ) : (
          <p>No programming language data available.</p>
        )}
      </div>

      {/* 2. REPOSITORY QUALITY */}
      <div className="insight-card">
        <h3>Repository Quality</h3>

        <div className="quality-grid">
          <div>
            <h2>{totalRepos}</h2>
            <p>Total Repositories</p>
          </div>

          <div>
            <h2>{totalStars}</h2>
            <p>Total Stars</p>
          </div>

          <div>
            <h2>{totalForks}</h2>
            <p>Total Forks</p>
          </div>

          <div>
            <h2>{averageStars}</h2>
            <p>Average Stars</p>
          </div>
        </div>
      </div>

      {/* 3. MOST POPULAR PROJECTS */}
      <div className="insight-card">
        <h3>Most Popular Projects</h3>

        <div className="popular-projects">
          {topRepositories.length > 0 ? (
            topRepositories.map((repo, index) => (
              <div className="popular-project" key={repo.id}>
                <div>
                  <span className="project-rank">#{index + 1}</span>

                  <h4>{repo.name}</h4>

                  <p>{repo.description || "No description available."}</p>
                </div>

                <div className="project-stats">
                  <span>★ {repo.stargazers_count}</span>
                  <span>⑂ {repo.forks_count}</span>
                </div>

                <a href={repo.html_url} target="_blank" rel="noreferrer">
                  View Project ↗
                </a>
              </div>
            ))
          ) : (
            <p>No repositories available.</p>
          )}
        </div>

        <div className="extra-project-insights">
          <div>
            <h4>Most Forked Project</h4>
            <p>
              {mostForkedRepo ? mostForkedRepo.name : "No project available"}
            </p>
          </div>

          <div>
            <h4>Recently Updated</h4>

            {recentlyUpdatedRepos.map((repo) => (
              <p key={repo.id}>{repo.name}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default DeveloperInsights;
