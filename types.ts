export interface RRGPoint {
  ratio: number;
  momentum: number;
  date: string;
}

export interface RRGSeries {
  ticker: string;
  sector: string;
  data: RRGPoint[];
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface ChartDimensions {
  width: number;
  height: number;
  margin: { top: number; right: number; bottom: number; left: number };
}