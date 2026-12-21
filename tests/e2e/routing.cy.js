/* eslint-env cypress */
import { visitAsDemo } from '../../cypress/support/demo';

describe('routing', () => {
  it('load route list', () => {
    visitAsDemo('/1d3dc3e03047b0c7');
    cy.get('.DriveList').should('be.visible');
    cy.get('.DriveEntry').should('be.visible');
    cy.get('.DriveEntry').should('have.length.greaterThan', 0);
  });

  it('load route from URL', () => {
    visitAsDemo('/1d3dc3e03047b0c7/000000dd--455f14369d');
    cy.get('video').should('have.attr', 'src').and('match', /^blob:/);
  });
});
