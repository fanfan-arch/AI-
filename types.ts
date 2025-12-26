
export interface AppConfig {
  provider: 'google' | 'deepseek' | 'qwen';
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface PowerDataPoint {
  time: string;
  solarMW: number;
  windMW: number;
  totalMW: number;
  loadMW: number;
  price: number;
  frequency: number;
  essMW: number;
  temperature?: number;
}

export interface WeatherDetailed {
  condition: string;
  temperature: number;
  minTemp: number;
  maxTemp: number;
  windSpeed: number;
  windDirection: string;
  humidity: number;
  pressure: number;
  precipitation: number;
  cloudCover: number;
  irradiance: number;
  aqi: number;
  description: string;
  trend1h: any[];
}

export interface TrainingLog {
  id: number;
  message: string;
  status: 'pending' | 'processing' | 'completed' | 'error' | 'alert';
  timestamp: string;
}

export interface PowerStation {
  id: string;
  name: string;
  type: 'solar' | 'wind' | 'hydro' | 'ess';
  currentOutputMW: number;
  capacityMW: number;
  efficiency: number;
  isFault?: boolean;
}

export interface DispatchStrategy {
  scenario: string;
  riskLevel: 'Normal' | 'High' | 'Critical';
  actions: { id: string; cmd: string; executed: boolean; reason: string }[];
  frequencyStatus: string;
}

export enum SystemStatus {
  IDLE = 'IDLE',
  RETRAINING = 'RETRAINING',
  FORECASTING = 'FORECASTING',
  READY = 'READY',
  ERROR = 'ERROR',
  EMERGENCY = 'EMERGENCY'
}

export type CalibrationStep = 'UPLOAD' | 'PHYSICS_AUGMENTATION' | 'TRAINING' | 'COMPLETE';

export interface CalibrationStats {
  dataPointsGenerated: number;
  currentYear: number;
  trainingEpoch: number;
  trainingLoss: number;
  accuracy: number;
}
