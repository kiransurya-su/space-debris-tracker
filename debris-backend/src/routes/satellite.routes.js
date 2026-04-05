const express = require("express");
const router = express.Router();
const controller = require("../controllers/satellite.controller");

router.get("/", controller.getSatellites);
router.post("/update", controller.updateSatellites);

module.exports = router;