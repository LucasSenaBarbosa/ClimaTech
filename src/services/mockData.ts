import type {
  User,
  Room,
  DeviceState,
  TemperatureReading,
  AutomationRule,
} from '@/types';

export const mockUser: User = {
  id: 'user-1',
  name: 'Ana Silva',
  email: 'ana@example.com',
  twoFactorEnabled: false,
};

export const mockRooms: Room[] = [
  {
    id: 'room-1',
    userId: 'user-1',
    name: 'Sala de Estar',
    deviceId: 'ESP-001',
    location: 'Térreo',
    idealTempMin: 20,
    idealTempMax: 24,
    createdAt: '2024-01-10T10:00:00.000Z',
  },
  {
    id: 'room-2',
    userId: 'user-1',
    name: 'Quarto Principal',
    deviceId: 'ESP-002',
    location: '1º Andar',
    idealTempMin: 18,
    idealTempMax: 22,
    createdAt: '2024-01-11T09:00:00.000Z',
  },
  {
    id: 'room-3',
    userId: 'user-1',
    name: 'Escritório',
    deviceId: 'ESP-003',
    location: '2º Andar',
    idealTempMin: 19,
    idealTempMax: 23,
    createdAt: '2024-01-12T08:00:00.000Z',
  },
];

export const mockDeviceStates: DeviceState[] = [
  {
    roomId: 'room-1',
    currentTemp: 22,
    targetTemp: 22,
    isOn: true,
    mode: 'cool',
    fanSpeed: 'medium',
    lastUpdated: new Date().toISOString(),
  },
  {
    roomId: 'room-2',
    currentTemp: 26,
    targetTemp: 20,
    isOn: true,
    mode: 'cool',
    fanSpeed: 'high',
    lastUpdated: new Date().toISOString(),
  },
  {
    roomId: 'room-3',
    currentTemp: 19,
    targetTemp: 21,
    isOn: false,
    mode: 'auto',
    fanSpeed: 'auto',
    lastUpdated: new Date().toISOString(),
  },
];

function generateHistory(roomId: string, baseTemp: number): TemperatureReading[] {
  const readings: TemperatureReading[] = [];
  const now = Date.now();
  for (let i = 23; i >= 0; i--) {
    const variation = (Math.random() - 0.5) * 4;
    readings.push({
      roomId,
      temp: Math.round((baseTemp + variation) * 10) / 10,
      timestamp: new Date(now - i * 30 * 60 * 1000).toISOString(),
    });
  }
  return readings;
}

export const mockTemperatureHistory: Record<string, TemperatureReading[]> = {
  'room-1': generateHistory('room-1', 22),
  'room-2': generateHistory('room-2', 26),
  'room-3': generateHistory('room-3', 19),
};

export const mockAutomationRules: AutomationRule[] = [
  {
    id: 'rule-1',
    roomId: 'room-1',
    name: 'Ligar de manhã',
    conditionType: 'schedule',
    scheduleStart: '07:00',
    scheduleEnd: '09:00',
    action: 'turn_on',
    isActive: true,
    createdAt: '2024-01-15T10:00:00.000Z',
  },
  {
    id: 'rule-2',
    roomId: 'room-2',
    name: 'Resfriamento automático',
    conditionType: 'temperature',
    tempMin: 25,
    tempMax: 35,
    action: 'set_temp',
    targetTemp: 22,
    isActive: true,
    createdAt: '2024-01-16T10:00:00.000Z',
  },
  {
    id: 'rule-3',
    roomId: 'room-3',
    name: 'Desligar à noite',
    conditionType: 'schedule',
    scheduleStart: '22:00',
    scheduleEnd: '23:59',
    action: 'turn_off',
    isActive: false,
    createdAt: '2024-01-17T10:00:00.000Z',
  },
];
