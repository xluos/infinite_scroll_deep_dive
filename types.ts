
export interface Item {
  id: number;
  color: string;
  height: number;
}

export enum AppState {
  IDLE = 'IDLE',
  SCROLLING = 'SCROLLING',
  FETCHING = 'FETCHING',
  APPENDING = 'APPENDING',
  ERROR = 'ERROR'
}

export interface ScrollMetrics {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

export interface VirtualRange {
  start: number;
  end: number;
  offsetY: number;
}
