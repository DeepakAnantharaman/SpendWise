# SpendWise: Personal Expense Tracker

A simple web app built with **HTML5, CSS3 and JavaScript** (no frameworks, no installs).

**Built by:** Deepak A, Panimalar Engineering College

## The real-world problem
Most students and young earners do not know where their money goes. Small daily spends add up, and they only notice when the balance is already low. Spreadsheets feel like work, so people stop tracking.

## The solution
SpendWise lets you log income and expenses in seconds, set a monthly budget, and see at once how much is left, which categories take most of your money, and a warning when spending nears the limit.

## Features
- Add income and expenses with category and date
- Monthly budget meter that turns amber at 80% and red when exceeded
- Balance, income and expense totals
- Spending by category with bars
- Filter by income or expenses, delete entries
- Data saved in the browser (localStorage), survives page refresh
- Download all transactions as CSV
- Responsive layout with automatic dark mode

## Concepts used
- **HTML5:** semantic tags, form validation (`required`, `min`, `type="number"`, `type="date"`), ARIA labels
- **CSS3:** variables, Grid, Flexbox, media queries, `prefers-color-scheme`, transitions
- **JavaScript:** DOM manipulation, events, event delegation, array methods (`filter`, `reduce`, `sort`), localStorage, JSON, Blob download, input escaping against HTML injection

## How to run
Open `index.html` in any browser. No server needed.

```
spendwise/
├── index.html
├── css/style.css
├── js/script.js
└── README.md
```
