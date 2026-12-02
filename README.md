# ☀️ Bank Rec Assist
Attention bookkeepers! Upload your bank statement and your accounting software export, and Bank Rec Assist sorts the month's transactions into matched and unmatched, so you can spend your time on the items that actually need attention.

# Link
[Check out the Site!](https://bank-rec-assist.onrender.com/)

# 📷 Images
<img width="1438" height="1176" alt="Screenshot 2026-10-04 at 5 37 53 PM" src="./public/imgs/Screenshot.png" />

# 📋 How to use
Log in with the demo account:

Email: test@test.com
Password: test

Then:

Enter the statement beginning and ending dates.
Upload the month's bank statement CSV and accounting software exported transactions CSV.
Click Sort Transactions.
Review the matched and unmatched transactions.
To pair transactions yourself, check one bank transaction and one accounting transaction, then click Update Selected to Matched.
Add notes explaining unmatched items (for example, "5 checks not yet cashed as of month end").
Revisit any month later from Saved Reconciliations.

# 📋 How the app works
The user logs in and uploads both CSV files.
Papa Parse reads each CSV in the browser and turns every row into a JavaScript object.
The parsed arrays are placed in hidden form fields and sent to the server in a POST request, once both files have finished parsing.
The server tags each transaction with its source (isBankTransaction: true/false), the logged-in user, and a shared reconciliationId that groups the upload.
Matching logic compares every accounting transaction with every bank transaction. When the date and amount are the same, both are flagged matched and the pair is recorded.
Every transaction is saved as its own document in the transactions collection, and every pair is saved in the matches collection.
The results page pulls this month's matched pairs (using Mongoose populate) and the unmatched transactions on each side, and displays them with EJS.
Users can manually match transactions, update notes, revisit saved reconciliations, or delete a month and start over.

# ✨ Features
Fully responsive design for desktop and mobile.         

# 🔨 Built With
HTML5 – structure,    
CSS3 – responsive design and background,    
JavaScript - frontend and backend.   
Node - backend.   

# 🚀 Coming Soon
Possible matches: flag transactions with the same amount but dates within a user-set tolerance
One-to-many matching: for example, one bank deposit that covers several accounting receipts
Support for real bank and accounting exports: different column layouts, debit/credit columns, and currency formatting
Running totals and a reconciled balance check

