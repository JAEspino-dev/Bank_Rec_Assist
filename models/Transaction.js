const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema({
  beginningStatementDate: {
    type: String,
    required: true,
  },
  endingStatementDate: {
    type: String,
    required: true, 
  },
  isBankTransaction: {
    type: Boolean, // true = from bank statement CSV, false = from accounting software CSV
    required: true,
  },
    date: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: "",
  },
  checkNumber: {
    type: String,
    default: "",
  },
  amount: {
    type: String,
    required: true,
  },
  matched: {
    type: Boolean,
    default: false,
  },
  possibleMatch: { // this is a future feature, not yet live
    type: Boolean,
    default: false,
  },
  reconciliationId: {
    type: mongoose.Schema.Types.ObjectId, // groups all transactions from one upload
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  notes:{
    type: String,
    required: false
  }
});

module.exports = mongoose.model("Transaction", TransactionSchema);
