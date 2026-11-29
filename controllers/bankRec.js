const cloudinary = require("../middleware/cloudinary");
const Post = require("../models/Post");
const Comment = require("../models/Comment");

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
      // I need to sort the tranasactions into 
      await Post.create({ // using await because we need the URL from Cloudinary
        title: req.body.title,
        image: result.secure_url, // result came from cloudinary
        cloudinaryId: result.public_id, // result came from cloudinary
        caption: req.body.caption,
        likes: 0,
        user: req.user.id,
      });
      console.log("BankRec has been added!");
      res.redirect("/profile");
    } catch (err) {
      console.log(err);
    }
  },
  updateBankRecs: async (req, res) => {
    try {
      await Post.findOneAndUpdate(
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
      let post = await Post.findById({ _id: req.params.id });
      // Delete image from cloudinary
      await cloudinary.uploader.destroy(post.cloudinaryId);
      // Delete post from db
      await Post.remove({ _id: req.params.id });
      console.log("Deleted Post");
      res.redirect("/profile");
    } catch (err) {
      res.redirect("/profile");
    }
  },
};


