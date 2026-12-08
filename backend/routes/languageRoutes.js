const express = require("express");
const router = express.Router();

const {
  getLanguages,
  getRepoLanguages,
} = require("../controllers/languageController");

// GET overall language statistics
router.get("/:username/languages", getLanguages);

// GET repository-wise language statistics
router.get("/:username/repos/languages", getRepoLanguages);

module.exports = router;
