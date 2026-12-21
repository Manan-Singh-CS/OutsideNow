import React from 'react';

export function About() {
  return (
    <article className="wrap">
      <h1>About OutsideNow</h1>

      <p>
        Should you go for a walk now or wait until lunch?
        OutsideNow compares weather and air quality for the
        next 72 hours to help you decide.
      </p>

      <p>
        This INST 377 project was designed for GreenSteps
        Community Recreation, a fictional organization that
        plans outdoor activities.
      </p>

      <h2>Where the data comes from</h2>

      <p>
        <a href="https://open-meteo.com/">Open-Meteo</a> provides
        the location, weather and air quality data. OutsideNow
        matches the readings by hour and gives each hour a
        <a href="/help"> score</a>.
      </p>

      <h2>Popular searches</h2>

      <p>
        When you pick a city and its forecast loads, the app
        saves the city and the time of your selection.
        Picking the same city again adds another count.
        Refreshing the page does not.
      </p>
    </article>
  );
}

export function Help() {
  return (
    <article className="wrap">
      <h1>Help &amp; scoring</h1>

      <p>
        Try <a href="/">searching for 20742</a> and choose
        College Park, Maryland. Click a bar or use the Hour
        menu to see the readings. Open the hourly table to
        compare several hours at once.
      </p>

      <p>
        Times are local to the city. The °C button also
        changes wind speed to km/h.
      </p>

      <h2>How the score works</h2>

      <p>
        Each hour starts at 100 points. A score of 80 or
        higher is Good, 60 to 79 is Fair and anything
        below 60 is Poor.
      </p>

      <table>
        <thead>
          <tr>
            <th>Factor</th>
            <th>Condition</th>
            <th>Points off</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>Temperature</td>
            <td>Below 50°F or above 85°F</td>
            <td>15</td>
          </tr>

          <tr>
            <td>Rain chance</td>
            <td>30% to under 60%</td>
            <td>15</td>
          </tr>

          <tr>
            <td>Rain chance</td>
            <td>60% or higher</td>
            <td>35</td>
          </tr>

          <tr>
            <td>Wind</td>
            <td>Above 20 mph</td>
            <td>15</td>
          </tr>

          <tr>
            <td>UV index</td>
            <td>6 or higher</td>
            <td>10</td>
          </tr>

          <tr>
            <td>Air quality</td>
            <td>AQI above 50 up to 100</td>
            <td>20</td>
          </tr>
        </tbody>
      </table>

      <p>
        For example, 45°F costs 15 points and an AQI of 65
        costs 20. If everything else is in range, the score
        is 65 out of 100.
      </p>

      <p>
        Only one rain deduction applies. An hour gets no
        score if a required reading is missing or the AQI
        is above 100. PM2.5 is shown for reference.
      </p>

      <h2>Suggested times</h2>

      <p>
        OutsideNow averages the scores of two hours in a row.
        It shows up to three time slots that don’t overlap.
        Earlier times win ties. Check daylight and local
        alerts before heading out.
      </p>
    </article>
  );
}