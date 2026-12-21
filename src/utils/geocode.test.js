import { afterEach, beforeEach, describe, test, expect, vi } from 'vitest';
import { priorityGetContext, reverseLookup, forwardLookup } from './geocode';
import reverseResponses from '../../cypress/fixtures/mapbox-reverse.json';
import forwardResponse from '../../cypress/fixtures/here-autosuggest.json';

const tacoBellQuery = 'Taco Bell, 3195 Market St, San Diego, CA 92102';
const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (input, { method }) => {
    const { hostname, pathname, searchParams } = new URL(input);
    expect(method).toBe('GET');
    if (hostname === 'api.mapbox.com') {
      const match = pathname.match(/^\/geocoding\/v5\/mapbox\.places\/([^/]+)\.json$/);
      expect(searchParams.get('limit')).toBe('1');
      if (match && Object.hasOwn(reverseResponses, match[1])) {
        return Response.json(reverseResponses[match[1]]);
      }
    }
    if (hostname === 'autosuggest.search.hereapi.com' && pathname === '/v1/autosuggest') {
      expect(searchParams.get('q')).toBe(tacoBellQuery);
      expect(searchParams.get('in')).toBe('bbox:-180,-90,180,90');
      expect(searchParams.get('limit')).toBe('20');
      return Response.json(forwardResponse);
    }
    throw new Error(`No geocoding fixture for ${hostname}${pathname}`);
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe('priorityGetContext', () => {
  test('should return the first context with a priority', () => {
    const contexts = [
      { id: 'place.123' },
      { id: 'locality.123' },
      { id: 'district.123' },
    ];
    expect(priorityGetContext(contexts)).toEqual(contexts[0]);
  });
});

describe('reverseLookup', () => {
  test('should return null if coords are [0, 0]', async () => {
    const result = await reverseLookup([0, 0]);
    expect(result).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('should return place names', async () => {
    expect(await reverseLookup([-117.12547, 32.71137], true)).toEqual({
      details: 'San Diego, CA 92102, United States',
      place: 'Market St',
    });
    expect(await reverseLookup([-117.166409, 32.731369], true)).toEqual({
      details: 'San Diego, CA 92101, United States',
      place: 'W Laurel St',
    });
    expect(await reverseLookup([-77.036551, 38.898104], true)).toEqual({
      details: 'Washington, DC 20037, United States',
      place: 'Pennsylvania Ave NW',
    });
    expect(await reverseLookup([-0.106640, 51.514209], true)).toEqual({
      details: 'London, EC4Y 1HY, United Kingdom',
      place: 'Fleet St',
    });
    expect(await reverseLookup([-2.076843, 51.894799], true)).toEqual({
      details: 'Cheltenham, GL50 1TX, United Kingdom',
      place: 'Montpellier Dr',
    });
  });
});

describe('forwardLookup', () => {
  test('should return null if query is empty', async () => {
    const result = await forwardLookup('');
    expect(result).toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('should return taco bell', async () => {
    const result = await forwardLookup(tacoBellQuery);
    const { lat, lng } = result[0].position;
    expect(lat).toBeCloseTo(32.71137, 2);
    expect(lng).toBeCloseTo(-117.12541, 2);
  });
});
