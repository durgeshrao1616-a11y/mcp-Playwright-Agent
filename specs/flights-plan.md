# Google Flights Search Test Plan

**Seed:** `tests/seed.spec.ts`

## 1. Google Flights — Mumbai to Delhi Round Trip

### 1.1 Search for Round Trip Flight
**Steps:**
1. Navigate to `https://www.google.com/travel/flights?gl=US&hl=en-US`
2. Verify page title contains "Google Flights"
3. Ensure "Round trip" is selected in the trip type dropdown
4. Click the origin field and type "Mumbai"
5. Select Mumbai (BOM) from the autocomplete dropdown
6. Click the destination field and type "Delhi"
7. Select New Delhi (DEL) from the autocomplete dropdown
8. Click the departure date field to open the calendar
9. Select March 19, 2026 as the departure date
10. Select March 28, 2026 as the return date
11. Click Done to close the calendar
12. Click the Search button (blue button)
13. Wait for results to load

### 1.2 Verify Flight Results
**Steps:**
1. Verify that flight results are displayed (at least one result card visible)
2. Verify the first result shows airline name (e.g., IndiGo)
3. Verify route shows BOM → DEL
4. Verify departure time is visible
5. Verify price is visible and is a dollar amount
6. Capture a screenshot of the first flight result
