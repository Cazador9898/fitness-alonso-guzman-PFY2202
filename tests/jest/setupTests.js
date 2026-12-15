// Jest + React Testing Library + MSW v1 (API rest.* compatible con Jest 29).
import 'whatwg-fetch';
import '@testing-library/jest-dom';
import { server } from './mocks/server.js';
import { resetTravelApiCache } from '../../src/services/travelApi.js';
import { resetFitnessApiCache } from '../../src/services/fitnessApi.js';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  resetTravelApiCache();
  resetFitnessApiCache();
  window.localStorage.clear();
});
afterAll(() => server.close());
