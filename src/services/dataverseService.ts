import type { IOperationResult } from '@microsoft/power-apps/data';
import type { IGetAllOptions } from '../generated/models/CommonModels';
import {
  Fl_forecastrecordsfl_status,
  type Fl_forecastrecords,
} from '../generated/models/Fl_forecastrecordsModel';
import type { Fl_locations, Fl_locationsBase } from '../generated/models/Fl_locationsModel';
import { Fl_forecastrecordsService } from '../generated/services/Fl_forecastrecordsService';
import { Fl_forecastrunhistoriesService } from '../generated/services/Fl_forecastrunhistoriesService';
import { Fl_locationsService } from '../generated/services/Fl_locationsService';
import { Fl_weathervariablesService } from '../generated/services/Fl_weathervariablesService';
import type { ForecastRecord, ForecastSummary, LocationInput } from '../types/weather';

type ExpandedForecast = Fl_forecastrecords & {
  fl_locationid?: { fl_locationname?: string };
  fl_weathervariableid?: { fl_variablename?: string };
  fl_LocationID?: { fl_locationname?: string };
  fl_WeatherVariableID?: { fl_variablename?: string };
  [key: string]: unknown;
};

function operationError<T>(result: IOperationResult<T>, operation: string): Error {
  const detail = result.error && 'message' in result.error ? result.error.message : undefined;
  return new Error(detail || `Dataverse could not ${operation}.`);
}

function requireSuccess<T>(result: IOperationResult<T>, operation: string): T {
  if (!result.success) throw operationError(result, operation);
  return result.data;
}

async function getAllPages<T>(
  fetchPage: (options: IGetAllOptions) => Promise<IOperationResult<T[]>>,
  options: IGetAllOptions = {},
): Promise<T[]> {
  const records: T[] = [];
  let skipToken: string | undefined;
  const seenTokens = new Set<string>();

  do {
    const result = await fetchPage({ ...options, skipToken });
    const page = requireSuccess(result, 'load Dataverse records');
    if (!Array.isArray(page)) throw new Error('Dataverse returned an invalid records response.');
    records.push(...page);
    skipToken = result.skipToken;
    if (skipToken && seenTokens.has(skipToken)) {
      throw new Error('Dataverse returned a repeated paging token.');
    }
    if (skipToken) seenTokens.add(skipToken);
  } while (skipToken);

  return records;
}

function getExpandedName(
  record: ExpandedForecast,
  navigationProperty: string,
  lowerCaseProperty: string,
  nameProperty: string,
): string {
  const related = record[navigationProperty] ?? record[lowerCaseProperty];
  if (related && typeof related === 'object' && nameProperty in related) {
    const name = Reflect.get(related, nameProperty);
    if (typeof name === 'string') return name;
  }

  const formattedName = record[`${lowerCaseProperty}name`];
  if (typeof formattedName === 'string') return formattedName;

  const annotation = record[`_${lowerCaseProperty}_value@OData.Community.Display.V1.FormattedValue`];
  return typeof annotation === 'string' ? annotation : 'Unknown';
}

function toForecastRecord(record: ExpandedForecast): ForecastRecord {
  const statusLabel = Fl_forecastrecordsfl_status[record.fl_status] ?? String(record.fl_status);
  return {
    id: record.fl_forecastrecordid,
    name: record.fl_forecastrecordname || 'Unnamed forecast',
    location: getExpandedName(record, 'fl_LocationID', 'fl_locationid', 'fl_locationname'),
    weatherVariable: getExpandedName(
      record,
      'fl_WeatherVariableID',
      'fl_weathervariableid',
      'fl_variablename',
    ),
    forecastDate: record.fl_forecastat,
    value: record.fl_forecastvalue,
    unit: record.fl_unit,
    status: record.fl_statusname || statusLabel,
  };
}

const forecastSelect = [
  'fl_forecastrecordid',
  'fl_forecastrecordname',
  'fl_forecastat',
  'fl_forecastvalue',
  'fl_status',
  'fl_unit',
];
const forecastExpand = [
  'fl_LocationID($select=fl_locationname)',
  'fl_WeatherVariableID($select=fl_variablename)',
];

async function getForecastRecords(top?: number): Promise<ForecastRecord[]> {
  const records = await getAllPages<ExpandedForecast>(
    (options) => Fl_forecastrecordsService.getAll<ExpandedForecast>(options),
    {
      select: forecastSelect,
      expand: forecastExpand,
      orderBy: ['fl_forecastat desc'],
      maxPageSize: 5000,
      ...(top ? { top } : {}),
    },
  );
  return records.map(toForecastRecord);
}

async function getCount<T>(
  fetchPage: (options: IGetAllOptions) => Promise<IOperationResult<T[]>>,
  primaryKey: string,
): Promise<number> {
  const result = await fetchPage({ select: [primaryKey], count: true, top: 1 });
  const data = requireSuccess(result, 'count Dataverse records');
  if (!Array.isArray(data)) throw new Error('Dataverse returned an invalid count response.');

  if (result.count !== undefined && result.count < 5000) return result.count;
  const allRecords = await getAllPages(fetchPage, {
    select: [primaryKey],
    maxPageSize: 5000,
  });
  return allRecords.length;
}

async function getTotalLocations(): Promise<number> {
  return getCount(
    (options) => Fl_locationsService.getAll(options),
    'fl_locationid',
  );
}

export const dataverseService = {
  async getForecastRecords(): Promise<ForecastRecord[]> {
    return getForecastRecords();
  },

  async getDashboardData(): Promise<{ summary: ForecastSummary; recentRecords: ForecastRecord[] }> {
    const [totalForecastRecords, totalLocations, totalWeatherVariables, totalForecastRuns, recentRecords] =
      await Promise.all([
        getCount((options) => Fl_forecastrecordsService.getAll(options), 'fl_forecastrecordid'),
        getTotalLocations(),
        getCount((options) => Fl_weathervariablesService.getAll(options), 'fl_weathervariableid'),
        getCount(
          (options) => Fl_forecastrunhistoriesService.getAll(options),
          'fl_forecastrunhistoryid',
        ),
        getForecastRecords(5),
      ]);

    return {
      summary: {
        totalForecastRecords,
        totalLocations,
        totalWeatherVariables,
        totalForecastRuns,
      },
      recentRecords,
    };
  },

  async getLocations(): Promise<Fl_locations[]> {
    return getAllPages(
      (options) => Fl_locationsService.getAll(options),
      {
        select: [
          'fl_locationid',
          'fl_locationname',
          'fl_country',
          'fl_latitude',
          'fl_longitude',
          'fl_timezone',
          'statecode',
        ],
        orderBy: ['fl_locationname asc'],
        maxPageSize: 5000,
      },
    );
  },

  async createLocation(input: LocationInput): Promise<Fl_locations> {
    const record: Omit<Fl_locationsBase, 'fl_locationid'> = {
      fl_locationname: input.name,
      fl_country: input.country,
      fl_latitude: input.latitude,
      fl_longitude: input.longitude,
      fl_timezone: input.timeZone,
      statecode: input.active ? 0 : 1,
      statuscode: input.active ? 1 : 2,
    };
    return requireSuccess(await Fl_locationsService.create(record), 'create the location');
  },

  async updateLocation(id: string, input: LocationInput): Promise<Fl_locations> {
    const changedFields: Partial<Omit<Fl_locationsBase, 'fl_locationid'>> = {
      fl_locationname: input.name,
      fl_country: input.country,
      fl_latitude: input.latitude,
      fl_longitude: input.longitude,
      fl_timezone: input.timeZone,
      statecode: input.active ? 0 : 1,
      statuscode: input.active ? 1 : 2,
    };
    return requireSuccess(
      await Fl_locationsService.update(id, changedFields),
      'update the location',
    );
  },

  async deleteLocation(id: string): Promise<void> {
    requireSuccess(await Fl_locationsService.delete(id), 'delete the location');
  },
};
