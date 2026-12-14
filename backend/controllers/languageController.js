const GITHUB_API = "https://api.github.com";

// Common headers for GitHub API requests
const getHeaders = () => {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "GitAnalyzer",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
};

// Fetch all public repositories
const fetchRepos = async (username) => {
  const response = await fetch(
    `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?per_page=100`,
    {
      headers: getHeaders(),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("GitHub Repository Error:", {
      status: response.status,
      message: data.message,
    });

    throw new Error(data.message || "Unable to fetch repositories");
  }

  return data;
};

// Fetch language data for one repository
const fetchRepoLanguages = async (repo) => {
  const response = await fetch(
    `${GITHUB_API}/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/languages`,
    {
      headers: getHeaders(),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    console.error(`Language Error (${repo.name}):`, {
      status: response.status,
      message: data.message,
    });

    return {};
  }

  return data;
};

// Process repositories with limited concurrency
const processWithLimit = async (repos, limit, callback) => {
  const results = [];

  for (let i = 0; i < repos.length; i += limit) {
    const batch = repos.slice(i, i + limit);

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

    const languageResults = await processWithLimit(
      repos,
      5,
      fetchRepoLanguages,
    );

    const languageStats = {};

    languageResults.forEach((languages) => {
      Object.entries(languages).forEach(([language, bytes]) => {
        languageStats[language] = (languageStats[language] || 0) + bytes;
      });
    });

    return res.status(200).json(languageStats);
  } catch (error) {
    console.error("Language calculation error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Repository-wise language statistics
const getRepoLanguages = async (req, res) => {
  try {
    const username = req.params.username;

    const repos = await fetchRepos(username);

    const languageResults = await processWithLimit(repos, 5, async (repo) => {
      const languages = await fetchRepoLanguages(repo);

      return {
        [repo.name]: languages,
      };
    });

    const repoLanguages = Object.assign({}, ...languageResults);

    return res.status(200).json(repoLanguages);
  } catch (error) {
    console.error("Repository language error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getLanguages,
  getRepoLanguages,
};
