const express = require("express");
const router = express.Router();

const { getUser } = require("../controllers/userController");

// GET user profile
router.get("/:username", getUser);

module.exports = router;
