const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Match = require("../models/Match");

module.exports = {

  getProfile: async (req, res) => {
      try {
        res.render("uploadStatementsAndSort.ejs", {user: req.user});
      } catch (err) {
        console.log(err);
      }
    },
  // Show the upload form
  transactionsManuallyMatched: async (req, res) => {
    try {
      res.render("MonthBankRecTransactionsSort.ejs");
    } catch (err) {
      console.log(err);
    }
  },

  //Open a saved reconciliation
  getBankRec: async (req, res) => {
    try {
      const reconciliationId = req.params.id
      // display the transactions via new EJS file
      // need to get 2 types of transactions from transactions collection, and 1 type of document from match collection 

      const accountingUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: false });
      const bankUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: true });
      console.log(accountingUnmatchedTransactions)
      console.log('This should be matched below')
      const matchedTransactions = await Match.find({ reconciliationId, matched: true }).populate('accountingTransaction').populate('bankTransaction')
      console.log(matchedTransactions)
      res.render("MonthBankRecTransactionsSort.ejs", { user: req.user, accountingUnmatchedTransactions, bankUnmatchedTransactions, matchedTransactions, reconciliationId });
    } catch (err) {
      console.log(err);
    }
  },

  // Upload to mongoDB collections, individual documents for each transaction and matches
  createBankRecs: async (req, res) => {
    try {
      // parsed CSV files as array of objects from papaparse in frontend
      const accountingCSVarrayOfObjects = JSON.parse(req.body.userUploadedAccountingSoftwareStatementCSVFile);
      const bankCSVarrayOfObjects = JSON.parse(req.body.userUploadedBankStatementCSVFile);
      const beginningStatementDate = req.body.statementBeginningDate
      const endingStatementDate = req.body.statementEndingDate
      // One id that ties every transaction and match from this csv file upload together
      const reconciliationId = new mongoose.Types.ObjectId();

      // map each object into a transaction that will then be saved as documents in our transaction collection
      // adding isBankTransaction true if transaction came from bank statement csv or false if transaction came from accounting software csv
      const accountingTransactions = accountingCSVarrayOfObjects.map((transactionObjectFromArrayOfObjects) => ({ // using an object literal here to create new objects that match transaction schema and will be store as a document in collection
        ...transactionObjectFromArrayOfObjects, // date, description, checkNumber, amount from the CSV
        isBankTransaction: false,
        _id: new mongoose.Types.ObjectId(),
        reconciliationId,
        user: req.user.id,
        notes: 'Add a note',
        beginningStatementDate: beginningStatementDate,
        endingStatementDate: endingStatementDate
      }));

      const bankTransactions = bankCSVarrayOfObjects.map((transactionObjectFromArrayOfObjects) => ({ // using an object literal here to create new objects that match transaction schema and will be store as a document in collection
        ...transactionObjectFromArrayOfObjects, // date, description, checkNumber, amount from the CSV
        isBankTransaction: true,
        _id: new mongoose.Types.ObjectId(),
        reconciliationId,
        user: req.user.id,
        notes: 'Add a note',
        beginningStatementDate: beginningStatementDate,
        endingStatementDate: endingStatementDate
      }));

      // Holds every pair we find, to save to the matches collection
      let matches = [];

      // these are exact matches, which are same date and same amount
      for (const oneAccountingTransaction of accountingTransactions) {
        for (const oneBankTransaction of bankTransactions) {
          // skip bank transactions already paired with something
          if (oneBankTransaction.matched) continue; // if matched property is true, then skip
          if (oneAccountingTransaction.date === oneBankTransaction.date && oneAccountingTransaction.amount === oneBankTransaction.amount) {
            // have both get flagged
            oneAccountingTransaction.matched = true;
            oneBankTransaction.matched = true;

            // record the pair, push into array, this will then be uploaded to mongoDB. Each pair is a document
            matches.push({
              bankTransaction: oneBankTransaction._id,
              accountingTransaction: oneAccountingTransaction._id,
              matched: true,
              reconciliationId,
              user: req.user.id,
            });

            // this accounting transaction found its partner transaction, move on to the next one
            break;
          }
        }
      }
      console.log(`Exact matches found: ${matches.length}`);

      // possible matches logic: (coming soon after demo day) Not happening in MVP

      // after the loop, the matched property is set, save the documents
      // Model.insertMany() inserts an array of documents in a single bulk operation
      // https://mongoosejs.com/docs/api/model.html#Model.insertMany()
      // The two arrays are spread into one combined array and saved in collection Transaction
      await Transaction.insertMany([...accountingTransactions, ...bankTransactions]);
      await Match.insertMany(matches);
      console.log("Transactions and matches saved!");

      // display the transactions via new EJS file
      // need to get 2 types of document transactions from transactions collection, and 1 type of document from match collection 

      const accountingUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: false });
      const bankUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: true });
      console.log(accountingUnmatchedTransactions)
      console.log('This should be matched below')
      const matchedTransactions = await Match.find({ reconciliationId, matched: true }).populate('accountingTransaction').populate('bankTransaction')
      console.log(matchedTransactions)
      res.render("MonthBankRecTransactionsSort.ejs", { user: req.user, accountingUnmatchedTransactions, bankUnmatchedTransactions, matchedTransactions, reconciliationId });
    } catch (err) {
      console.log(err);
    }
  },

  // updateBankRecDocument
  updateMatches: async (req, res) => {
  try {
    console.log(req.body);

    const reconciliationId = req.params.id;

    // { bankStatmentTransactionManuallySelected: [...], accountingSoftwareTransactionManuallySelected: [...] }
    const transactionsToUpdateToMatched = JSON.parse(req.body.transactionsThatNeedToBeUpdatedToMatched);
    console.log(transactionsToUpdateToMatched);
    console.log(reconciliationId);

    // the one bank and one accounting transaction the user checked
    const oneBankTransactionId = transactionsToUpdateToMatched.bankStatmentTransactionManuallySelected[0];
    const oneAccountingTransactionId = transactionsToUpdateToMatched.accountingSoftwareTransactionManuallySelected[0];

    // these transactions are already in the database, so update them there
    // Model.updateMany() updates every document that matches the filter
    // https://mongoosejs.com/docs/api/model.html#Model.updateMany()
    await Transaction.updateMany(
      { _id: { $in: [oneBankTransactionId, oneAccountingTransactionId] }, reconciliationId, user: req.user.id },
      { matched: true }
    );

    // record the pair in the matches collection, same shape as createBankRecs
    // Model.create() saves one new document
    // saving to the collection using the schema:
    await Match.create({
      bankTransaction: oneBankTransactionId,
      accountingTransaction: oneAccountingTransactionId,
      matched: true,
      reconciliationId,
      user: req.user.id,
    });

    console.log("Transactions manually matched!");
    // display the transactions via new EJS file
      // need to get 2 types of transactions from transactions collection, and 1 type of document from match collection 

      const accountingUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: false });
      const bankUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: true });
      console.log(accountingUnmatchedTransactions)
      console.log('This should be matched below')
      const matchedTransactions = await Match.find({ reconciliationId, matched: true }).populate('accountingTransaction').populate('bankTransaction')
      console.log(matchedTransactions)
      res.render("MonthBankRecTransactionsSort.ejs", { user: req.user, accountingUnmatchedTransactions, bankUnmatchedTransactions, matchedTransactions, reconciliationId });
    } catch (err) {
      console.log(err);
    }
  },
  
  updateNotes: async (req, res) => {
      try {
        const notes = req.body.notes
        const reconciliationId = req.params.id
        await Transaction.updateMany(
          { reconciliationId: req.params.id }, // finds docs where `yourProperty` exists
          { $set: { notes: notes } } // updates the property
        );
        console.log("Note Updated for first transaction document that matched reconciliationID");
      // display the transactions via new EJS file
      // need to get 2 types of transactions from transactions collection, and 1 type of document from match collection 

      const accountingUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: false });
      const bankUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: true });
      console.log(accountingUnmatchedTransactions)
      console.log('This should be matched below')
      const matchedTransactions = await Match.find({ reconciliationId, matched: true }).populate('accountingTransaction').populate('bankTransaction')
      console.log(matchedTransactions)
      res.render("MonthBankRecTransactionsSort.ejs", { user: req.user, accountingUnmatchedTransactions, bankUnmatchedTransactions, matchedTransactions, reconciliationId });
    } catch (err) {
      console.log(err);
    }
    },

  // Delete a reconciliation: its transactions and its matches
  deleteBankRecs: async (req, res) => {
    try {
      // const reconciliationId = req.params.id 
      // console.log(reconciliationId)

      const getAllTheTransactionsFromBothMatchedAndTransactionCollectionsToDelete = { reconciliationId: req.params.id, user: req.user.id };
      // Model.deleteMany() deletes all documents from a MongoDB collection that match a given filter condition.
      // https://mongoosejs.com/docs/api/model.html#Model.deleteMany()
      await Match.deleteMany(getAllTheTransactionsFromBothMatchedAndTransactionCollectionsToDelete);
      await Transaction.deleteMany(getAllTheTransactionsFromBothMatchedAndTransactionCollectionsToDelete);
      console.log("Deleted Month's Reconciliation");
      res.redirect("/profile");
    } catch (err) {
      console.log(err);
      res.redirect("/profile");
    }
  },
  getAllSavedMonthsRecs: async (req, res) => {
      try {
        console.log('working')
        let arrayToSendToFrontEnd = []
        const uniqueTransactionsReconciliationID = await Transaction.distinct('reconciliationId');
        console.log(uniqueTransactionsReconciliationID)
      
        for(const reconciliationId of uniqueTransactionsReconciliationID){
          console.log(reconciliationId)
          // need to get 2 types of transactions from transactions collection, and 1 type of document from match collection 

          const accountingUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: false });
          const bankUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: true });
          const matchedTransactions = await Match.find({ reconciliationId, matched: true }).populate('accountingTransaction').populate('bankTransaction')
          console.log('This is where the accountingTransaction should appear:')
          console.log(accountingUnmatchedTransactions)
          // const beginningStatementDate = Transaction.find({ reconciliationId, matched: false, isBankTransaction: false })
          // const endingStatemenetDate = 
          // const notes = 
          arrayToSendToFrontEnd.push({ reconciliationId, accountingUnmatchedTransactions, bankUnmatchedTransactions, matchedTransactions})
          console.log(arrayToSendToFrontEnd)
        }

        // display the transactions via new EJS file
      // need to get 2 types of transactions from transactions collection, and 1 type of document from match collection 

      // const accountingUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: false });
      // const bankUnmatchedTransactions = await Transaction.find({ reconciliationId, matched: false, isBankTransaction: true });
      // console.log(accountingUnmatchedTransactions)
      // console.log('This should be matched below')
      // const matchedTransactions = await Match.find({ reconciliationId, matched: true }).populate('accountingTransaction').populate('bankTransaction')
      // console.log(matchedTransactions)
      res.render("viewAllSavedBankRecs.ejs", { user: req.user, arrayToSendToFrontEnd });
    } catch (err) {
      console.log(err);
    }
    },
};
