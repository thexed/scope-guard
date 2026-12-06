# Scope Guard

Check proposed asset and time pairs against a fictional authorization record.

## Run the demo

Download or clone the repository, then open `index.html` in a modern browser. The interface and sample data run on your machine with no dependencies or backend.

The sample produces one in-scope, two out-of-scope and two review-required rows. The program compares exact names and UTC timestamps against fixed example rules. It makes no network requests.

## Implementation

- `index.html` contains the interface and styling.
- `app.js` contains the sample data, logic and rendering.
- The examples use fictional records. File input and analysis stay in your browser.
