const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      useFindAndModify: false,
      useCreateIndex: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log("MongoDB URI loaded:", !!process.env.MONGODB_URI);
    console.log(process.env.MONGODB_URI);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

module.exports = connectDB;
