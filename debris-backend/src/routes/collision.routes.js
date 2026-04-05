const express = require("express");
const router = express.Router();
const controller = require("../controllers/collision.controller");

router.get("/", controller.runCollisionCheck);

module.exports = router;