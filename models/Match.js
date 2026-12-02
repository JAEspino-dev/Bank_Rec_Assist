// Matched transaction schema
const mongoose = require("mongoose");

const MatchSchema = new mongoose.Schema({
  bankTransaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Transaction",
    required: true,
  },
  accountingTransaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Transaction",
    required: true,
  },
  matched: {
    type: Boolean, // true = exact match, or a possible match the user confirmed
    default: false,
  },
  possibleMatch: {
    type: Boolean, // true = same amount, dates within tolerance, not confirmed yet
    default: false,
  },
  dayDiff: {
    type: Number,
    default: 0,
  },
  reconciliationId: {
    type: mongoose.Schema.Types.ObjectId,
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
});

module.exports = mongoose.model("Match", MatchSchema);