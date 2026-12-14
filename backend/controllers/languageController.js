const GITHUB_API = "https://api.github.com";

const getHeaders = () => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "GitAnalyzer",
  Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
});

// Fetch repositories
const fetchRepos = async (username) => {
  const response = await fetch(
    `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?per_page=100`,
    { headers: getHeaders() },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch repositories");
  }

  return data;
};

// Limit simultaneous GitHub requests
const processWithLimit = async (items, limit, callback) => {
  const results = [];

  for (let i = 0; i < items.length; i += limit) {
    const batch = items.slice(i, i + limit);
    const batchResults = await Promise.all(batch.map(callback));
    results.push(...batchResults);
  }

  return results;
};

// Overall language statistics
const getLanguages = async (req, res) => {
  try {
    const username = req.params.username;
    const repos = await fetchRepos(username);

    const results = await processWithLimit(repos, 5, async (repo) => {
      const response = await fetch(
        `${GITHUB_API}/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/languages`,
        { headers: getHeaders() },
      );

      if (!response.ok) {
        console.error(
          `Language API failed for ${repo.name}: ${response.status}`,
        );
        return {};
      }

      return response.json();
    });

    const languageStats = {};

    results.forEach((languages) => {
      Object.entries(languages).forEach(([language, bytes]) => {
        languageStats[language] = (languageStats[language] || 0) + bytes;
      });
    });

    return res.json(languageStats);
  } catch (error) {
    console.error("Language calculation error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// Repository-wise language statistics
const getRepoLanguages = async (req, res) => {
  try {
    const username = req.params.username;
    const repos = await fetchRepos(username);

    const results = await processWithLimit(repos, 5, async (repo) => {
      const response = await fetch(
        `${GITHUB_API}/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/languages`,
        { headers: getHeaders() },
      );

      if (!response.ok) return [repo.name, {}];

      return [repo.name, await response.json()];
    });

    return res.json(Object.fromEntries(results));
  } catch (error) {
    console.error("Repository language error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getLanguages,
  getRepoLanguages,
};
