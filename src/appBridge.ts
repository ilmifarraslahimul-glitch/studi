import type { AppDataV2, RouteId } from './types';

export interface AppBridgeHandlers {
  getAppData: () => AppDataV2;
  saveAppData: () => void;
  refreshLegacyUI: () => void;
  navigateTo: (route: RouteId) => void;
  showToast: (msg: string, type?: 'success' | 'achievement' | 'error' | 'info') => void;
}

let bridge: AppBridgeHandlers | null = null;

export function registerAppBridge(handlers: AppBridgeHandlers): void {
  bridge = handlers;
}

export function getAppBridge(): AppBridgeHandlers | null {
  return bridge;
}
