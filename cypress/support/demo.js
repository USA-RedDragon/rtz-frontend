const dongleId = '1d3dc3e03047b0c7';
const logId = '000000dd--455f14369d';
const routeName = `${dongleId}|${logId}`;
const mediaRoot = '/__demo_api__/media';
const token = 'test-fixture';
const start = Date.UTC(2025, 5, 30, 12);
const minute = 60_000;
const segmentNumbers = Array.from({ length: 8 }, (_, i) => i);
const device = { dongle_id: dongleId, alias: 'Demo Device', device_type: 'tici', is_owner: false, shared: true };

function missingFixture(req) {
  const { hostname, pathname } = new URL(req.url);
  throw new Error(`Missing demo fixture for ${req.method} ${hostname}${pathname}`);
}

function demoRoute(origin) {
  return {
    dongle_id: dongleId,
    fullname: routeName,
    url: `${origin}${mediaRoot}`,
    start_time_utc_millis: start,
    end_time_utc_millis: start + 8 * minute,
    create_time: start,
    segment_numbers: segmentNumbers,
    segment_start_times: segmentNumbers.map((i) => start + i * minute),
    segment_end_times: segmentNumbers.map((i) => start + (i + 1) * minute),
    maxqlog: 0,
    length: 4.2,
    start_lng: -117.12547,
    start_lat: 32.71137,
    end_lng: -117.12547,
    end_lat: 32.71137,
  };
}

export function stubDemoServices() {
  const origin = Cypress.config('baseUrl');
  const api = '/__demo_api__';

  // Fail closed if the app requests an API route which has no fixture.
  cy.intercept({ pathname: `${api}/**` }, missingFixture);
  cy.intercept({ hostname: 'api.mapbox.com', pathname: '/geocoding/**' }, missingFixture);
  cy.intercept({ hostname: 'autosuggest.search.hereapi.com' }, missingFixture);
  cy.intercept({ method: 'GET', pathname: '/config.js' }, {
    fixture: 'demo-config.txt',
    headers: { 'content-type': 'application/javascript', 'cache-control': 'no-store' },
  });
  cy.intercept({ method: 'GET', pathname: `${api}/v1/me/` }, (req) => {
    expect(req.headers.authorization).to.equal(`JWT ${token}`);
    req.reply({ id: 1, email: 'demo@example.invalid', superuser: false });
  });
  cy.intercept({ method: 'GET', pathname: `${api}/v1/me/devices/` }, [device]);
  cy.intercept({ method: 'GET', pathname: `${api}/v1.1/devices/${dongleId}/` }, device);
  cy.intercept({ method: 'GET', pathname: `${api}/v1/devices/${dongleId}/routes_segments` }, [demoRoute(origin)]);
  cy.intercept({ method: 'GET', pathname: `${mediaRoot}/*/sprite.jpg` }, { fixture: 'demo-sprite.jpg,null' });
  cy.intercept({ method: 'GET', pathname: `${mediaRoot}/0/events.json` }, []);
  cy.intercept({ method: 'GET', pathname: `${mediaRoot}/0/coords.json` }, [
    { t: 0, lng: -117.12547, lat: 32.71137 },
    { t: 1, lng: -117.12545, lat: 32.71139 },
  ]);

  cy.fixture('mapbox-reverse.json').then((replies) => {
    // The drive list rounds coordinates to three decimals before reverseLookup.
    cy.intercept({ method: 'GET', hostname: 'api.mapbox.com', pathname: '/geocoding/v5/mapbox.places/-117.125,32.711.json', query: { limit: '1' } }, {
      body: replies['-117.12547,32.71137'],
      headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' },
    }).as('reverseGeocode');
  });
  cy.intercept({ method: 'GET', hostname: 'autosuggest.search.hereapi.com', pathname: '/v1/autosuggest' }, {
    fixture: 'here-autosuggest.json',
    headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' },
  });

  // Use the exact player library the app requests, plus a synthetic HLS clip.
  cy.readFile('node_modules/hls.js/dist/hls.min.js', { log: false }).then((body) => {
    cy.intercept('GET', 'https://cdn.jsdelivr.net/npm/hls.js@1.4.8/dist/hls.min.js', {
      body,
      headers: { 'content-type': 'application/javascript', 'cache-control': 'no-store' },
    });
  });
  cy.intercept({ method: 'GET', pathname: `${api}/v1/route/*/qcamera.m3u8` }, {
    fixture: 'demo-video.m3u8',
    headers: { 'content-type': 'application/vnd.apple.mpegurl' },
  }).as('demoPlaylist');
  cy.intercept({ method: 'GET', pathname: `${api}/v1/route/*/demo-video.ts` }, {
    fixture: 'demo-video.ts,null',
    headers: { 'content-type': 'video/mp2t' },
  }).as('demoSegment');
  cy.clock(Date.UTC(2025, 6, 1), ['Date']);
}

export function visitAsDemo(path) {
  // demo.cy.js covers the actual login. Route tests start with the synthetic
  // session so they don't interrupt the login reload with another visit.
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem('authorization', token);
    },
  });
}
