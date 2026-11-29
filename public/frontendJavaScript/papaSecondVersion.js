// this is how I will locally parse csv files before sending to backend
const accountingSoftwareFile_input = document.getElementById('userUploadedAccountingSoftwareStatementCSVFile')
const bankStatementFile_input = document.getElementById('userUploadedBankStatementCSVFile')

let csvParseAccountingSoftwareCompleted = 0
let csvParseBankStatementFileCompleted = 0

const upload = document.getElementById('csvParseInDOM')

upload.addEventListener('click', () => {
    console.log('Sort Transactions button has been clicked')

    // run papaparse to get parsed csv files: 
    Papa.parse(accountingSoftwareFile_input.files[0], {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function (results, file) {
            // I have a parsed csv file as an array of objects, I need to put it in a hidden elements on ejs page, to then submit with form
            document.querySelector('[name=userUploadedAccountingSoftwareStatementCSVFile]').value = JSON.stringify(results.data)
            csvParseAccountingSoftwareCompleted++ // parse has been completed, this is going to be part of my conditional for sending POST request to backend
            submitFormToBackend() // check if both files have been parsed, and then submit to backend
        }
    })
    Papa.parse(bankStatementFile_input.files[0], {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function (results) {
            // I have a parsed csv file as an array of objects, I need to put it in a hidden elements on ejs page, to then submit with form
            document.querySelector('[name=userUploadedBankStatementCSVFile]').value = JSON.stringify(results.data)
            csvParseBankStatementFileCompleted++ // parse has been completed, this is going to be part of my conditional for sending POST request to backend
            submitFormToBackend() // check if both files have been parsed, and then submit to backend
        }
    })

})

// .submit() performs same action that a button with type="submit" would do
function submitFormToBackend(){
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

// now I have 2 CSV files, I need to create 1 collection with both sets of csv files data: 
//
// matched transactions,
// bank statement unmatched transactions,
// accounting software unmatched transactions,
// bank_statement and accounting_software possible matched tranasctions (amount matched, but date is off by tolerance set)