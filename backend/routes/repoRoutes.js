const express = require("express");
const router = express.Router();

const { getRepos } = require("../controllers/repoController");

// GET all repositories
router.get("/:username/repos", getRepos);

module.exports = router;
