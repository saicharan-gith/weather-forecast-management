# Weather Forecast Management

A responsive React 18, TypeScript, Vite, Fluent UI v9 Power Apps Code App. Data access uses the generated Power Apps Dataverse SDK services for `fl_location`, `fl_weathervariable`, `fl_forecastrunhistory`, and `fl_forecastrecord`.

## Getting started

```sh
npm install
npm run dev
```

Dataverse calls use the app's Power Apps runtime context and generated services under `src/generated/services`. Run the app from its configured Power Apps Code Apps environment to authenticate and access the connected tables. A standalone Vite session without that runtime context cannot authenticate to Dataverse.

## Dataverse data and access

- The Dashboard loads record counts for all four tables and the five newest forecast records.
- Forecast Management loads the forecast records and related location/weather-variable names, then supports sorting and filtering.
- Locations supports create, read, update, and delete operations on `fl_location`. Location form values follow the generated Dataverse schema, including country, coordinates, time zone code, and active state.
- Settings stores the selected theme and automatic refresh interval in browser local storage.
- The runtime identity needs appropriate Dataverse privileges on the four tables. Failed operations are shown in the UI.

Dashboard counts use Dataverse's count annotation when it is below 5,000. Dataverse caps that annotation at 5,000, so the app pages through record IDs to calculate exact counts when the annotation is capped or unavailable.

## Validation and production build

```sh
npm run typecheck
npm run build
```
