describe('IndieHub — базові перевірки', () => {
  beforeEach(() => {
    cy.resetAppState();
    cy.visit('/');
  });

  it('застосунок завантажується та відображає базову структуру', () => {
    cy.get('body').should('be.visible');
    cy.title().should('not.be.empty');
    cy.get('#root').should('exist');
    cy.get('header').should('be.visible').and('contain.text', 'IndieHub');
    cy.get('footer').should('be.visible').and('contain.text', '© 2026 IndieHub');
  });
});
