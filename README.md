# Weather Cards — Manual Entry

A tiny, beautiful front‑end app where students **type** weather details and the app renders elegant cards in a responsive grid. **No APIs, no network calls.** Data persists in **localStorage**, so cards survive refreshes.

## Features
- Add cards with: City (required), Country, Unit, Temperature, Feels like, Condition, Humidity, Wind.
- Remove a card, or Clear all (with confirm).
- Responsive grid (1 / 2 / 3 columns).
- Clean, accessible form with validation and friendly errors.
- Condition‑matched inline SVG icons (sun, cloud, rain, haze/fog, wind, snow, storm).
- Numbers formatted (whole °; 1 decimal for wind).
- “Last updated” shown as **x min ago** and kept fresh.

## Run locally
No build tools needed. Just open `index.html` in a modern browser.

1. Download and unzip the project.
2. Double‑click `index.html` (or serve with any static server).
3. Add a few cities using the form.

## Testing scenarios
- Add three valid cities; resize the window to see 1/2/3‑column grid.
- Remove the middle card; others keep their state.
- Refresh the page; cards are still there (localStorage).
- Invalid input: leave “City” empty or type “abc” for Humidity → clear message.
- Click **Clear all** → confirm dialog → grid becomes empty and shows the empty state.

## Notes
- No secrets. No network calls.
- Fast first paint; pure HTML/CSS/JS, zero dependencies.
- Accessible labels, good contrast, keyboard friendly.
- Handles edge cases like very long city names and missing optional numbers.

## Deliverables guidance
- **Desktop screenshot:** After adding 2–3 cards, take a screenshot at ~1280px width.
- **Mobile screenshot:** Narrow the window to ~360–414px width and capture again.
- **Screen recording (30–45s):** Record adding a card, removing another, clearing all, and refreshing to show persistence.

