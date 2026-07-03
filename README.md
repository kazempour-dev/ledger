# Kazempour Ledger

Kazempour Ledger is a multilingual personal finance tracker built with HTML, CSS and JavaScript. It helps users record income and expenses, review their balance, filter transactions and keep their data inside the browser with LocalStorage.

## Features

- Add income and expense records
- Edit a saved transaction
- Delete a single transaction
- Clear all records when needed
- Search and filter transactions
- Custom category input with simple suggestions
- Decimal amount support, including dot and comma formats
- Persian, English and Swiss French interface
- Toman for Persian and CHF for English/French
- Responsive layout for mobile, tablet and desktop
- No external JavaScript libraries

## Project structure

```text
kazempour-ledger/
├── index.html
├── styles.css
├── assets/
│   └── favicon.svg
└── js/
    ├── config.js        Language text and main settings
    ├── state.js         Current app state
    ├── dom.js           DOM element references
    ├── formatters.js    Money, date, number and text helpers
    ├── storage.js       LocalStorage load and save functions
    ├── transactions.js  Transaction validation and data actions
    ├── chart.js         Canvas chart rendering
    ├── ui.js            Page rendering and form behavior
    └── app.js           Start-up and event listeners
```

## Notes

Data is saved locally in the user's browser. This is suitable for a front-end project without a server, but it should not be used for sensitive financial information.
