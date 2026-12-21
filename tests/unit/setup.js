import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from "@testing-library/jest-dom/matchers";

// The Mapbox SDK validates the token format at import time. Never load
// public/config.js here: test code must not use live provider credentials.
window.MAPBOX_TOKEN = `pk.${window.btoa('{}')}.fixture`;
window.HERE_API_KEY = 'test-fixture';

expect.extend(matchers);

afterEach(() => {
  cleanup();
});
