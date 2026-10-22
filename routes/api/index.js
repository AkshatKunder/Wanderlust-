const express = require("express");
const router = express.Router();
const listingsRouter = require("./listings");
const authRouter = require("./auth");

router.use("/listings", listingsRouter);
router.use("/auth", authRouter);

module.exports = router;
