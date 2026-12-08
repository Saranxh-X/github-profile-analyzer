const getLanguages = async (req, res) => {
  try {
    const username = req.params.username;

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`,
    );

    if (!response.ok) {
      return res.status(response.status).json({
        message: "Unable to fetch repositories",
      });
    }

    const repos = await response.json();
    const languageStats = {};

    await Promise.all(
      repos.map(async (repo) => {
        const langResponse = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/languages`,
        );

        if (!langResponse.ok) {
          throw new Error("Unable to fetch language data");
        }

        const languages = await langResponse.json();

        for (const language in languages) {
          languageStats[language] =
            (languageStats[language] || 0) + languages[language];
        }
      }),
    );

    res.json(languageStats);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to calculate language statistics",
    });
  }
};

const getRepoLanguages = async (req, res) => {
  try {
    const username = req.params.username;

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`,
    );

    if (!response.ok) {
      return res.status(response.status).json({
        message: "Unable to fetch repositories",
      });
    }

    const repos = await response.json();
    const repoLanguages = {};

    await Promise.all(
      repos.map(async (repo) => {
        const langResponse = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}/languages`,
        );

        if (!langResponse.ok) {
          throw new Error("Unable to fetch repository languages");
        }

        const languages = await langResponse.json();

        repoLanguages[repo.name] = languages;
      }),
    );

    res.json(repoLanguages);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to fetch repository language statistics",
    });
  }
};

module.exports = { getLanguages, getRepoLanguages };
