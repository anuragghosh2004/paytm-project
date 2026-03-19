const express = require("express");
const mongoose = require("mongoose");
const { Account } = require("../db");
const accountRouter = express.Router();
const { authMiddleware } = require("../middleware"); // Fix typo: middlewear -> middleware

accountRouter.get("/balance", authMiddleware, async (req, res) => {
  const account = await Account.findOne({ userid: req.userid });
  if (!account) {
    return res.status(404).json({ message: "Account not found" });
  }
  res.json({
    balance: account.balance,
  });
});

accountRouter.post("/transfer", authMiddleware, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { amount, to } = req.body;

    const account = await Account.findOne({ userid: req.userid }).session(session);
    if (!account || account.balance < amount) {
      await session.abortTransaction();
      return res.status(400).json({
        message: "Insufficient balance",
      });
    }

    const toAccount = await Account.findOne({ userid: to }).session(session);
    if (!toAccount) {
      await session.abortTransaction();
      return res.status(400).json({
        message: "Invalid account",
      });
    }

    await Account.updateOne({ userid: req.userid }, { $inc: { balance: -amount } }).session(session);
    await Account.updateOne({ userid: to }, { $inc: { balance: amount } }).session(session);

    await session.commitTransaction();
    res.json({
      message: "Transfer successful",
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ message: "Server error", error: error.message });
  } finally {
    session.endSession();
  }
});

module.exports = accountRouter;