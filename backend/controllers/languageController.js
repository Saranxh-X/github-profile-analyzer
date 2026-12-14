const getLanguages = async (req, res) => {
  try {
    const username = req.params.username;

    // Fetch all public repositories
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`,
      {
        headers: {
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();

      return res.status(response.status).json({
        message: errorData.message || "Unable to fetch repositories",
      });
    }

    const repos = await response.json();
    const languageStats = {};

    // Fetch language statistics for every repository
    await Promise.all(
      repos.map(async (repo) => {
        try {
          const langResponse = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/languages`,
            {
              headers: {
                Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
                Accept: "application/vnd.github+json",
              },
            },
          );

          if (!langResponse.ok) {
            console.error(
              `Failed to fetch languages for ${repo.name}:`,
              langResponse.status,
            );
            return;
          }

          const languages = await langResponse.json();

          for (const language in languages) {
            languageStats[language] =
              (languageStats[language] || 0) + languages[language];
          }
        } catch (error) {
          console.error(`Error processing ${repo.name}:`, error);
        }
      }),
    );

    res.json(languageStats);
  } catch (error) {
    console.error("Language calculation error:", error);

    res.status(500).json({
      message: "Unable to calculate language statistics",
    });
  }
};

const getRepoLanguages = async (req, res) => {
  try {
    const username = req.params.username;

    // Fetch all public repositories
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`,
      {
        headers: {
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();

      return res.status(response.status).json({
        message: errorData.message || "Unable to fetch repositories",
      });
    }

    const repos = await response.json();
    const repoLanguages = {};

    // Fetch language statistics for each repository
    await Promise.all(
      repos.map(async (repo) => {
        try {
          const langResponse = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/languages`,
            {
              headers: {
                Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
                Accept: "application/vnd.github+json",
              },
            },
          );

          if (!langResponse.ok) {
            console.error(
              `Failed to fetch languages for ${repo.name}:`,
              langResponse.status,
            );

            repoLanguages[repo.name] = {};
            return;
          }

          const languages = await langResponse.json();

          repoLanguages[repo.name] = languages;
        } catch (error) {
          console.error(`Error processing ${repo.name}:`, error);
          repoLanguages[repo.name] = {};
        }
      }),
    );

    res.json(repoLanguages);
  } catch (error) {
    console.error("Repository language error:", error);

    res.status(500).json({
      message: "Unable to fetch repository language statistics",
    });
  }
};

module.exports = {
  getLanguages,
  getRepoLanguages,
};
