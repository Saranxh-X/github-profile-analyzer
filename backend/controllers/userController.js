const getUser = async (req, res) => {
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
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      { headers },
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        message: data.message || "Unable to fetch GitHub profile",
      });
    }

    // Return raw GitHub profile data
    return res.status(200).json(data);
  } catch (error) {
    console.error("User Controller Error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = { getUser };
