Cypress.Commands.add('resetAppState', () => {
  cy.clearLocalStorage();
  cy.clearCookies();
});

Cypress.Commands.add('registerViaUI', ({ username, email, password }) => {
  cy.visit('/register');
  cy.get('input[placeholder="Як до вас звертатися?"]').clear().type(username);
  cy.get('input[placeholder="name@example.com"]').clear().type(email);
  cy.get('input[placeholder="Створіть пароль"]').clear().type(password);
  cy.get('input[placeholder="Повторіть пароль"]').clear().type(password);
  cy.get('button[type="submit"]').click();
  cy.location('pathname', { timeout: 10000 }).should('eq', '/');
});

Cypress.Commands.add('loginViaUI', ({ email, password }) => {
  cy.visit('/login');
  cy.get('input[placeholder="name@example.com"]').clear().type(email);
  cy.get('input[placeholder="Введіть пароль"]').clear().type(password);
  cy.get('button[type="submit"]').click();
  cy.location('pathname', { timeout: 10000 }).should('eq', '/');
});
