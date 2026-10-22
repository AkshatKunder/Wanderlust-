const express = require("express");
const router = express.Router();
const WrapAsync = require("../../utils/WrapAsync");
const authController = require("../../controllers/api/auth");

router.get("/me", authController.me);
router.post("/signup", WrapAsync(authController.signup));
router.post("/login", authController.login);
router.post("/logout", authController.logout);

module.exports = router;
