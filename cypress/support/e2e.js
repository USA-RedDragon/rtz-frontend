import 'cypress-mochawesome-reporter/register';
import { registerCommand } from 'cypress-wait-for-stable-dom';
import { stubDemoServices } from './demo';

registerCommand();

beforeEach(() => {
  // Clear persistent app data before startup, not during every page load.
  // The demo also stores auth in localForage, which Cypress does not reset.
  cy.intercept('GET', '/__reset_demo__', {
    body: '<!doctype html><title>Reset demo state</title>',
    headers: { 'content-type': 'text/html', 'cache-control': 'no-store' },
  });
  cy.visit('/__reset_demo__');
  cy.window().then((win) => {
    win.localStorage.clear();
    win.sessionStorage.clear();
    return Promise.all(['localforage', 'cacheDB'].map((name) => (
      new Cypress.Promise((resolve, reject) => {
        const request = win.indexedDB.deleteDatabase(name);
        request.onsuccess = resolve;
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error(`Cannot reset open test database ${name}`));
      })
    )));
  });
  stubDemoServices();
});
