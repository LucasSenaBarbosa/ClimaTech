export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  twoFactorEnabled: boolean;
}

export interface Room {
  id: string;
  userId: string;
  name: string;
  deviceId: string;
  location?: string;
  idealTempMin: number;
  idealTempMax: number;
  createdAt: string;
}

export interface DeviceState {
  roomId: string;
  currentTemp: number;
  targetTemp: number;
  isOn: boolean;
  mode: DeviceMode;
  fanSpeed: FanSpeed;
  lastUpdated: string;
}

export type DeviceMode = 'cool' | 'fan' | 'dry' | 'heat' | 'auto';
export type FanSpeed = 'low' | 'medium' | 'high' | 'auto';

export interface TemperatureReading {
  roomId: string;
  temp: number;
  timestamp: string;
}

export interface AutomationRule {
  id: string;
  roomId: string;
  name: string;
  conditionType: 'schedule' | 'temperature';
  scheduleStart?: string;
  scheduleEnd?: string;
  tempMin?: number;
  tempMax?: number;
  action: AutomationAction;
  targetTemp?: number;
  isActive: boolean;
  createdAt: string;
}

export type AutomationAction = 'turn_on' | 'turn_off' | 'set_temp';

export interface AutomationLog {
  id: string;
  ruleId: string;
  roomId: string;
  executedAt: string;
  action: AutomationAction;
  success: boolean;
}

export interface ThemePreferences {
  mode: 'light' | 'dark';
  backgroundColor: string;
  backgroundOpacity: number;
}

export type IndicatorStatus = 'ok' | 'warning' | 'critical';
