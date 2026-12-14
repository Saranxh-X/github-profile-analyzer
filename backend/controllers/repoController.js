const getRepos = async (req, res) => {
  try {
    const username = req.params.username;

    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitAnalyzer",
    };

    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      { headers },
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("GitHub Repository API Error:", {
        status: response.status,
        message: data.message,
      });

      return res.status(response.status).json({
        success: false,
        message: data.message || "Unable to fetch repositories",
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error("Repository Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { getRepos };
