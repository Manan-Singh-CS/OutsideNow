# Forecast Testing

## Location Search

The Open-Meteo API was tested using College Park, Maryland and
College Park, Georgia to make sure cities with the same name
return different locations.

| Location | Location ID |
| --- | --- |
| College Park, Maryland | 4351977 |
| College Park, Georgia | 4188815 |

Searching for the ZIP code 20742 also returned College Park, Maryland.

## Weather Testing

The weather and air quality APIs were tested on December 20, 2026.
Both locations returned 96 hours of matching data.

The following results are from the saved forecast for December 21.

| Location | Time | Temperature | AQI | Score |
| --- | --- | --- | --- | --- |
| Maryland | 10 AM | 46.6°F | 51 | 65 |
| Maryland | 12 PM | 50.7°F | 50 | 100 |
| Georgia | 12 PM | 53.6°F | 61 | 80 |

Maryland received a higher score at noon because the temperature
and air quality were within the preferred range. Georgia lost
20 points because its AQI was above 50.

## Sample Data

These files are used to test the application in demo mode.

- [Maryland](data/college-park-md.csv)
- [Georgia](data/college-park-ga.csv)

## Data Sources

- [Open-Meteo](https://open-meteo.com/) - Weather forecasts
- [GeoNames](https://www.geonames.org/) - Location information
- [CAMS](https://atmosphere.copernicus.eu/) - Air quality data
- [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) - Data license

The sample files combine weather and air quality readings with
location IDs, units and local time offsets. OutsideNow calculates
the scores separately.