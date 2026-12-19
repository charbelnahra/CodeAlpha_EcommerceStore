const express = require("express");
const router = express.Router();

const { getBestSellers } = require("../controllers/bestSellerController");

router.get("/", getBestSellers);

module.exports = router;
