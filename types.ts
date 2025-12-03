export interface Shoe {
  id: number;
  name: string;
  brand: string;
  mileage: number;
  maxMileage: number;
  color: string;
}

export interface IntervalDetails {
  sets: number;
  workDist: number; // meters
  restTime: number; // seconds
}

export interface Goal {
  id: number;
  date: string; // YYYY-MM-DD
  type: 'distance' | 'interval';
  targetDist: number; // km
  targetPace: string; // mm:ss
  intervalDetails?: IntervalDetails;
  achieved: boolean;
}

export interface Record {
  id: number;
  date: string; // YYYY-MM-DD
  distance: number; // km
  time: string; // mm:ss or hh:mm:ss
  pace: string; // mm:ss
  avgHr?: number;
  maxHr?: number;
  cadence?: number;
  shoeId: number | string;
}

export interface CalendarDay {
  date: Date;
  dateStr: string;
  isToday: boolean;
  hasGoal: boolean;
  hasRecord: boolean;
  isCurrentMonth?: boolean;
}

export interface PickerState {
  targetDistInt: number;
  targetPaceMin: number;
  targetPaceSec: number;
  intervalSets: number;
  intervalWorkDist: number;
  intervalRestTime: number;
  actualDistInt: number;
  actualTimeMin: number;
  actualTimeSec: number;
  shoeId: string;
  isComplete: boolean;
}