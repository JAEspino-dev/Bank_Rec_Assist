const express = require("express");
const router = express.Router();
const upload = require("../middleware/multer");
const bankRecController = require("../controllers/bankRec");
const { ensureAuth, ensureGuest } = require("../middleware/auth");

// bankRec Routes - simplified for now
router.get("/viewSavedBankRec/:id", ensureAuth, bankRecController.getBankRec)

router.post("/sortLogic", bankRecController.createBankRecs);
router.post("/:id/matchUpdate", bankRecController.updateMatches);
// these 2 server requests below were originally post requests from the browser(client) but with this npm packet: const methodOverride = require("method-override"); in server.js now the post requests can become put or delete requests, with an addtional query parameter in the action of the forms '?_method=(either put or delete)
//Use forms for put / delete
// app.use(methodOverride("_method"));
router.get("/:id", ensureAuth, bankRecController.transactionsManuallyMatched); // the colon id ":id" is a query parameter that lets me grab the id entered by the Feeds.ejs
router.put("/notesUpdate/:id", bankRecController.updateNotes);

router.delete("/deleteBankRec/:id", bankRecController.deleteBankRecs);

module.exports = router;
