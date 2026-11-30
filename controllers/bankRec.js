const cloudinary = require("../middleware/cloudinary");
const Comment = require("../models/Comment");
const MonthReconciliation = require("../models/MonthReconciliation")

module.exports = {

  getBankRecs: async (req, res) => {
    try {

      res.render("SamplePost.ejs");
    } catch (err) {
      console.log(err);
    }
  },


  createBankRecs: async (req, res) => {
    try {
      JSON.parse(req.body.userUploadedAccountingSoftwareStatementCSVFile)
      JSON.parse(req.body.userUploadedBankStatementCSVFile)
      console.log(req.body.userUploadedAccountingSoftwareStatementCSVFile)
      console.log(req.body.userUploadedBankStatementCSVFile)
      // parsed CSV files have arrived to backend as array of object transactions
      // I need to sort the transactions into 4 possibilities

      // await MonthReconciliation.create({ // using await because we need the URL from Cloudinary
      //   title: req.body.title,
      //   image: result.secure_url, // result came from cloudinary
      //   cloudinaryId: result.public_id, // result came from cloudinary
      //   caption: req.body.caption,
      //   likes: 0,
      //   user: req.user.id,
      // });
      console.log("BankRec has been added!");
      res.redirect("/profile");
    } catch (err) {
      console.log(err);
    }
  },

// need to be able to update unmatched transactions to matched
  updateBankRecDocument: async (req, res) => {
    try {
      await MonthReconciliation.findOneAndUpdate(
        { _id: req.params.id },
        {
          $inc: { likes: 1 },
        }
      );
      console.log("Likes +1");
      res.redirect(`/post/${req.params.id}`);
    } catch (err) {
      console.log(err);
    }
  },


  deleteBankRecs: async (req, res) => {
    try {
      // Find post by id
      let MonthReconciliationToDelete = await MonthReconciliation.findById({ _id: req.params.id });
      // Delete image from cloudinary
      await cloudinary.uploader.destroy(MonthReconciliationToDelete.cloudinaryId);
      // Delete MonthReconciliation from db
      await MonthReconciliationToDelete.remove({ _id: req.params.id });
      console.log("Deleted Month's Reconciliation");
      res.redirect("/profile");
    } catch (err) {
      res.redirect("/profile");
    }
  },
};


