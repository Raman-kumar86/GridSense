import { io } from 'socket.io-client';
import { mockUtilityData } from '../data/mockUtilityData';

const base = (import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_REACT_APP_SOCKET_URL || process.env.REACT_APP_SOCKET_URL || '');
let baseSocket;
let telemetryNs;
let mockTimer;
let watchdog;

export const connect = () => {
  if (!baseSocket) baseSocket = io(base || '/', { transports: ['websocket'] });
  return baseSocket;
};

export const disconnect = () => {
  if (telemetryNs) telemetryNs.disconnect();
  telemetryNs = null;
  if (baseSocket) baseSocket.disconnect();
  baseSocket = null;
};

export const onTelemetry = (fn) => {
  if (!telemetryNs) telemetryNs = io((base || '/') + '/telemetry', { transports: ['websocket'] });
  telemetryNs.on('telemetry', fn);
  const startMock = () => {
    if (!mockTimer) {
      mockTimer = setInterval(() => {
        const entries = Object.values(mockUtilityData).filter((r) => typeof r.lat === 'number' && typeof r.lon === 'number');
        const pick = entries[Math.floor(Math.random() * entries.length)];
        fn({ timestamp: Date.now(), positionId: pick.utility_name, lat: pick.lat, lon: pick.lon, voltage: 220 + Math.random() * 5, current: 5 + Math.random() * 2, status: ['OK', 'WARNING', 'CRITICAL'][Math.floor(Math.random() * 3)] });
      }, 1500);
    }
  };

  // If socket can't connect quickly, start mock stream
  watchdog = setTimeout(startMock, 1800);
  telemetryNs.on('connect', () => {
    if (watchdog) { clearTimeout(watchdog); watchdog = null; }
    if (mockTimer) { clearInterval(mockTimer); mockTimer = null; }
  });
  telemetryNs.on('connect_error', startMock);
  telemetryNs.on('error', startMock);
  telemetryNs.on('disconnect', startMock);
  return () => {
    telemetryNs && telemetryNs.off('telemetry', fn);
    if (mockTimer) { clearInterval(mockTimer); mockTimer = null; }
    if (watchdog) { clearTimeout(watchdog); watchdog = null; }
  };
};

export const onPositionUpdate = (fn) => {
  connect();
  baseSocket.on('position:update', fn);
  return () => baseSocket && baseSocket.off('position:update', fn);
};

export default { connect, disconnect, onTelemetry, onPositionUpdate };