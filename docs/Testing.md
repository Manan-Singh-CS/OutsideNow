# Test OutsideNow

## Checks run on December 20, 2026

- `npm test` passed 11 checks. They cover the scoring rules, missing readings, the two demo forecasts, city IDs, popularity counts and unit conversion.
- `npm run test:live` returned 72 complete hours and three suggestions for each College Park in Maryland and Georgia. Live results change with the forecast.

## Repeat the demo

1. Run `npm run demo`. Open [Home](http://127.0.0.1:5173).
2. Search for College Park. Select Maryland. Check the first suggestion for noon to 2 PM on December 21.
3. Change the hour menu from 11 AM to noon on December 21. The score rises from 65 to 100. Open why this window? to see the two scores.
4. Switch periods and open hourly table. Each period should show 24 rows. Switch units and check that the score stays the same.
5. Search for Georgia, then select Maryland again. In a fresh demo, Maryland should have two selections and Georgia one. Refresh the page and make sure the counts stay the same.
6. Stop Node with Control+C. Start the demo again and open Home.
