const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Import routes
const userRoutes = require("./routes/userRoutes");
const repoRoutes = require("./routes/repoRoutes");
const languageRoutes = require("./routes/languageRoutes");

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("GitHub Profile Analyzer API is running!");
});

// Connect routes
app.use("/api/users", userRoutes);
app.use("/api/users", repoRoutes);
app.use("/api/users", languageRoutes);

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
