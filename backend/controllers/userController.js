const getUser = async (req, res) => {
  try {
    const username = req.params.username;

    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "GitAnalyzer",
    };

    // Add authentication only if a token exists
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      { headers },
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("GitHub API Error:", response.status, data.message);

      return res.status(response.status).json({
        success: false,
        message: data.message || "GitHub API request failed",
      });
    }

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Server Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { getUser };
