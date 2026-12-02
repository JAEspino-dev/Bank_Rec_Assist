const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth");
const homeController = require("../controllers/home");
const postsController = require("../controllers/posts");
const bankRecController = require("../controllers/bankRec")
const { ensureAuth, ensureGuest } = require("../middleware/auth");

//Main Routes - simplified for now
router.get("/", homeController.getIndex);
router.get("/profile", ensureAuth, bankRecController.getProfile); // ensureAuth, if logged in then run next function
router.get("/feed", ensureAuth, postsController.getFeed);
router.get("/allSaveMonthsBankRecs", ensureAuth, bankRecController.getAllSavedMonthsRecs);
router.get("/login", authController.getLogin);
router.post("/login", authController.postLogin);
router.get("/logout", authController.logout);
router.get("/signup", authController.getSignup);
router.post("/signup", authController.postSignup);

module.exports = router;