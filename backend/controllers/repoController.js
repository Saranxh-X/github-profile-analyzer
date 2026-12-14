const getRepos = async (req, res) => {
  try {
    const username = req.params.username;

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
      return res.status(response.status).json({
        message: "Unable to fetch repositories",
      });
    }

    const repos = await response.json();

    res.json(repos);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = { getRepos };
