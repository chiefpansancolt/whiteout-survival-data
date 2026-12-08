import { QueryBase } from '@/common/query-base';
import data from '@/data/chief/facilities.json';
import { Facility } from '@/types';

export const STARTING_BUILDING_POWER = 400;

const facilityData: Facility[] = data as Facility[];

export class FacilityQuery extends QueryBase<Facility> {
  constructor(data: Facility[] = facilityData) {
    super(data);
  }
}

export function facilities(source: Facility[] = facilityData): FacilityQuery {
  return new FacilityQuery(source);
}
