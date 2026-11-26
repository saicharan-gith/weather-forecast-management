export interface ForecastRecord {
  id: string;
  name: string;
  location: string;
  weatherVariable: string;
  forecastDate: string;
  value: number;
  unit: string;
  status: string;
}

export interface LocationInput {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timeZone: number;
  active: boolean;
}

export interface ForecastSummary {
  totalForecastRecords: number;
  totalLocations: number;
  totalWeatherVariables: number;
  totalForecastRuns: number;
}
