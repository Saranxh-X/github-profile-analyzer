const getUser = async (req, res) => {
  try {
    const username = req.params.username;

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
        },
      },
    );

    if (!response.ok) {
      return res.status(response.status).json({
        message: "GitHub user not found",
      });
    }

    const userData = await response.json();

    res.json(userData);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = { getUser };
