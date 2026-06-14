describe('Offer page', () => {
  beforeEach(() => {
    cy.intercept('GET', 'https://static.doxxbet.sk/offer/list.json', {
      fixture: 'offer-list.json',
    }).as('getOffer');
  });

  it('shows filters, finds the highest odd, and adds a match to the ticket', () => {
    cy.visit('/offer');
    cy.wait('@getOffer');

    cy.get('[data-cy="offer-shell"]').should('be.visible');
    cy.get('[data-cy="filter-sidebar"]').should('be.visible');

    cy.get('[data-cy="filter-sport"][data-filter-key="football"]').click();
    cy.get('[data-cy="sports-list"]').should('contain', 'Futbal');
    cy.get('[data-cy="match-row"]').should('have.length', 2);
    cy.get('[data-cy="sport-section"][data-sport-id="54"]')
      .should('have.class', 'mat-expanded')
      .children('mat-expansion-panel-header')
      .click();
    cy.get('[data-cy="sport-section"][data-sport-id="54"]').should(
      'not.have.class',
      'mat-expanded',
    );

    cy.get('[data-cy="highlight-best-button"]').click();
    cy.get('[data-cy="sport-section"][data-sport-id="54"]').should('have.class', 'mat-expanded');
    cy.get('[data-cy="highlighted-odd-value"]').should('have.text', '4.20');

    cy.get('[data-cy="odd-button"][data-rate="4.20"]')
      .should('be.visible')
      .and('have.class', 'odd-highlight')
      .click();

    cy.get('[data-event-chance-type-id="1001"]').should('have.class', 'match-row--selected');
    cy.get('[data-cy="selected-odds-count"]').should('have.text', '1');
    cy.get('[data-cy="betslip-drawer"]')
      .should('be.visible')
      .and('have.class', 'betslip-drawer--open');
    cy.get('[data-cy="betslip-item"]')
      .should('contain', 'Slovan Bratislava - Kosice')
      .and('contain', '2 / 4.20');
  });
});
