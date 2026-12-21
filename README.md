# OutsideNow

OutsideNow helps users find the best time to go outside based on weather and air quality. Users can search for a city or ZIP code and view the forecast for the next 72 hours.

The website also recommends the best two hour periods for outdoor activities.

## Target Browsers

- Google Chrome
- Safari
- Firefox
- Microsoft Edge

## Documentation

- [Testing](docs/Testing.md)

## Developer Manual

### Installation

Install Node.js and open the project folder in VS Code.

Run the following commands in the terminal.

```bash
npm ci
npm run dev
```

Open http://localhost:5173 in your browser.

### Database Setup

1. Create a Supabase project.
2. Run the code from `supabase/schema.sql` in the SQL Editor.
3. Create a `.env.local` file in the main project folder.
4. Add your Supabase URL and secret key.

```
SUPABASE_URL=your_url
SUPABASE_SECRET_KEY=your_key
```

Restart the server after saving the file. Keep your secret key private.

### Testing

Run the following command to test the application.

```bash
npm test
```

The tests check weather scores, suggested times, popular searches and unit conversions.

### Running the Production Build

```bash
npm run build
npm start
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/search?q=20742 | Searches for a city or ZIP code |
| GET | /api/outlook?locationId=1 | Returns weather and air quality forecasts |
| GET | /api/popular | Returns the five most popular locations |
| POST | /api/popular | Records a selected location |

Use the location ID returned by the search endpoint. The POST request accepts a JSON body such as `{"locationId":1}`.

### Known Issues

- Forecasts can be up to 30 minutes old.
- Missing air quality data can prevent scores from being calculated.
- Suggested times may include nighttime hours.

### Future Improvements

- Add a daylight filter.
- Allow users to save favorite locations.
- Add more weather information.

### Technologies Used

- React
- Node.js
- Supabase
- Recharts
- Lucide React
- Vercel

### Data Sources

- [Open-Meteo](https://open-meteo.com/)
- [GeoNames](https://www.geonames.org/)
- [CAMS Air Quality](https://open-meteo.com/en/docs/air-quality-api#attribution)

### Acknowledgments

OpenAI image generation was used for the background illustration.