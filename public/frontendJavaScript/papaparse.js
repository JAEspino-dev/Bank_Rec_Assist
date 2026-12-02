// this contains papaParse function, and MonthBankRecTransactionsSort.ejs functions

// this is how I will locally parse csv files before sending to backend
const accountingSoftwareFile_input = document.getElementById('userUploadedAccountingSoftwareStatementCSVFile')
const bankStatementFile_input = document.getElementById('userUploadedBankStatementCSVFile')

// need these counters to determine when both CSV files have been parsed
let csvParseAccountingSoftwareCompleted = 0
let csvParseBankStatementFileCompleted = 0

// storing button element in variable
const upload = document.getElementById('csvParseInDOM')
if(upload){
upload.addEventListener('click', () => {
    console.log('Sort Transactions button has been clicked')

    // run papaparse to get parsed csv files: 
    Papa.parse(accountingSoftwareFile_input.files[0], {
        header: true, // first row (date,description,checkNumber,amount) becomes the object keys
        skipEmptyLines: 'greedy', // skips lines that are only spaces
        dynamicTyping: false, // keep every value as a string: "-300.00" stays "-300.00"
        complete: function (results, file) {
            // I have a parsed csv file as an array of objects, I need to put it in a hidden elements on ejs page, to then submit with form
            document.querySelector('[name=userUploadedAccountingSoftwareStatementCSVFile]').value = JSON.stringify(results.data)
            csvParseAccountingSoftwareCompleted++ // parse has been completed, this is going to be part of my conditional for sending POST request to backend
            console.log('Accounting Software CSV parse completed')
            submitFormToBackend() // check if both files have been parsed, and then submit to backend
        }
    })
    Papa.parse(bankStatementFile_input.files[0], {
        header: true, // first row (date,description,checkNumber,amount) becomes the object keys
        skipEmptyLines: 'greedy', // skips lines that are only spaces
        dynamicTyping: false, // keep every value as a string: "-300.00" stays "-300.00"
        complete: function (results) {
            // I have a parsed csv file as an array of objects, I need to put it in a hidden elements on ejs page, to then submit with form
            document.querySelector('[name=userUploadedBankStatementCSVFile]').value = JSON.stringify(results.data)
            csvParseBankStatementFileCompleted++ // parse has been completed, this is going to be part of my conditional for sending POST request to backend
            console.log('Bank Statement CSV parse completed')
            submitFormToBackend() // check if both files have been parsed, and then submit to backend
        }
    })

})
}

// .submit() performs same action that a button with type="submit" would do
function submitFormToBackend() {
    if (csvParseBankStatementFileCompleted === 1 && csvParseAccountingSoftwareCompleted === 1) {
        document.querySelector('form').submit()
    }
}

// papa parse function: 
// reviewed this video to learn how to use npm package papaparse(local file): https://www.youtube.com/watch?v=s2PKu_HvIHU 
// https://www.npmjs.com/package/papaparse , Documentation: https://www.papaparse.com/docs
// async function PapaParse(file_inp, selector) {
//     let arrayObj = []
//     await Papa.parse(file_inp.files[0], {
//         download: true,
//         header:true,
//         skipEmptyLines:true,
//         complete: function(results){
//             arrayObj = results.data;
//             console.log(arrayObj)
//             document.querySelector(selector).value = JSON.stringify(arrayObj)
//             console.log('This is the array that will be sent with JSON ')
//             console.log(document.querySelector(selector).value)
//              console.log(JSON.stringify(arrayObj))

//         }
//     })
// }

// transactionsThatNeedToBeUpdatedToMatched

// storing button element in variable
const updateToMatchedButton = document.getElementById('updateToMatchedButton')
if(updateToMatchedButton){
updateToMatchedButton.addEventListener('click', (e) => {
    // every checked box with this class → an array of their name attributes (the transaction _ids)
    const bankStatmentTransactionManuallySelected = [...document.querySelectorAll('.aBankStatmentUnmatchedTransaction:checked')].map(checkbox => checkbox.name)
    const accountingSoftwareTransactionManuallySelected = [...document.querySelectorAll('.anAccountingSoftwareUnmatchedTransaction:checked')].map(checkbox => checkbox.name)

    console.log(bankStatmentTransactionManuallySelected, accountingSoftwareTransactionManuallySelected)

    // need at least one from each side to make a match
    if (bankStatmentTransactionManuallySelected.length === 0 || accountingSoftwareTransactionManuallySelected.length === 0) {
        e.preventDefault() // stop the form from submitting
        alert('Select at least one bank transaction and one accounting transaction.')
        return
    }

    // put both lists in the hidden input so they go to the backend with the form
    document.querySelector('[name=transactionsThatNeedToBeUpdatedToMatched]').value = JSON.stringify({ bankStatmentTransactionManuallySelected: bankStatmentTransactionManuallySelected, accountingSoftwareTransactionManuallySelected: accountingSoftwareTransactionManuallySelected })

    console.log(
        document.querySelector(
            '[name=transactionsThatNeedToBeUpdatedToMatched]'
        ).value
    )
    // document.querySelector('form').submit()
})
}