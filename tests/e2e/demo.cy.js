/* eslint-env cypress */

describe('demo mode', () => {
  it('should load demo route', () => {
    cy.visit('/');
    cy.get('a').contains('Try the demo').click();
    cy.get('.DriveList').should('be.visible');
    cy.wait('@reverseGeocode').its('response.statusCode').should('eq', 200);
    cy.get('.DriveEntry').first().should('contain.text', 'Stockton').and('contain.text', 'San Diego, CA');
    cy.get('.DriveEntry').first().should('be.visible').click({force: true});
    cy.get('video').invoke('attr', 'src').should('match', /^blob:/);
    cy.wait('@demoPlaylist').its('response.statusCode').should('eq', 200);
    cy.wait('@demoSegment').its('response.statusCode').should('eq', 200);
  });
});
