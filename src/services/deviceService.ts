import type { DeviceState, DeviceMode, FanSpeed, TemperatureReading } from '@/types';
import { mockDeviceStates, mockTemperatureHistory } from './mockData';
import { validateTargetTemp } from '@/utils/validators';

// In-memory store
let deviceStates: DeviceState[] = mockDeviceStates.map((s) => ({ ...s }));

export function getDeviceState(roomId: string): DeviceState {
  const state = deviceStates.find((s) => s.roomId === roomId);
  if (!state) {
    throw new Error(`Estado do dispositivo não encontrado para a sala "${roomId}".`);
  }
  return { ...state };
}

export type DeviceCommand =
  | { command: 'set_power'; value: 'on' | 'off' }
  | { command: 'set_temp'; value: number }
  | { command: 'set_mode'; value: DeviceMode }
  | { command: 'set_fan_speed'; value: FanSpeed };

export async function sendCommand(
  roomId: string,
  cmd: DeviceCommand
): Promise<DeviceState> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  const index = deviceStates.findIndex((s) => s.roomId === roomId);
  if (index === -1) {
    throw new Error(`Dispositivo não encontrado para a sala "${roomId}".`);
  }

  const state = { ...deviceStates[index] };

  switch (cmd.command) {
    case 'set_power':
      state.isOn = cmd.value === 'on';
      break;
    case 'set_temp':
      validateTargetTemp(cmd.value);
      state.targetTemp = cmd.value;
      break;
    case 'set_mode':
      state.mode = cmd.value;
      break;
    case 'set_fan_speed':
      state.fanSpeed = cmd.value;
      break;
  }

  state.lastUpdated = new Date().toISOString();
  deviceStates[index] = state;
  return { ...state };
}

export function getTemperatureHistory(roomId: string): TemperatureReading[] {
  const history = mockTemperatureHistory[roomId];
  if (!history) {
    return [];
  }
  return [...history];
}

/** Reset store — used in tests */
export function _resetDeviceStates(): void {
  deviceStates = mockDeviceStates.map((s) => ({ ...s }));
}
