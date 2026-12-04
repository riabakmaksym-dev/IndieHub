describe('Навігація, публічні маршрути та захист доступу', () => {
  beforeEach(() => {
    cy.resetAppState();
  });

  it('перенаправляє неавторизованого користувача з головної сторінки на /register', () => {
    cy.visit('/');
    cy.location('pathname').should('eq', '/register');
    cy.contains('h1', 'Форма реєстрації').should('be.visible');
  });

  it('блокує доступ до захищених сторінок /profile та /create-team для гостя', () => {
    cy.visit('/profile');
    cy.location('pathname').should('eq', '/login');
    cy.contains('h1', 'Вхід до акаунта').should('be.visible');

    cy.visit('/create-team');
    cy.location('pathname').should('eq', '/login');
    cy.contains('h1', 'Вхід до акаунта').should('be.visible');
  });

  it('перенаправляє неіснуючі маршрути на сторінку 404 з можливістю повернення', () => {
    cy.visit('/unknown-route-e2e-check');
    cy.location('pathname').should('eq', '/404');
    cy.contains('h1', '404').should('be.visible');
    cy.contains('Сторінку не знайдено').should('be.visible');
    cy.contains('a', 'Повернутися на головну').should('have.attr', 'href', '/').click();
    cy.location('pathname').should('eq', '/register');
  });

  it('відображає коректну навігацію для гостя у шапці та підвалі', () => {
    cy.visit('/login');
    cy.get('header').within(() => {
      cy.contains('IndieHub').should('be.visible');
      cy.contains('a', 'Головна').should('have.attr', 'href', '/');
      cy.contains('a', 'Знайти учасників').should('have.attr', 'href', '/developers');
      cy.contains('a', 'Мої команди').should('have.attr', 'href', '/teams');
      cy.contains('a', 'Увійти').should('have.attr', 'href', '/login');
      cy.contains('a', 'Реєстрація').should('have.attr', 'href', '/register');
      cy.contains('Вийти').should('not.exist');
    });
    cy.get('footer').should('contain.text', '© 2026 IndieHub');
  });

  it('дозволяє гостю переглядати публічний каталог команд, деталі команди та обробляє неіснуючу команду', () => {
    cy.visit('/teams');
    cy.contains('h1', 'Усі команди').should('be.visible');
    cy.contains('Echoes of Aether').should('be.visible');
    cy.contains('Pixel Nomads').should('be.visible');

    cy.visit('/teams/1');
    cy.contains('h1', 'Echoes of Aether').should('be.visible');
    cy.contains('Учасники команди').should('be.visible');

    cy.visit('/teams/non-existent-id-99999');
    cy.contains('h2', 'Команду не знайдено').should('be.visible');
    cy.contains('a', 'Повернутися до списку').click();
    cy.location('pathname').should('eq', '/teams');
  });

  it('перенаправляє гостя на /login при спробі зареєструватися спеціалістом або запросити учасника', () => {
    cy.visit('/developers');
    cy.contains('h1', 'Знайти учасників').should('be.visible');
    cy.contains('button', 'Зареєструватися як спеціаліст').click();
    cy.location('pathname').should('eq', '/login');

    cy.visit('/developers');
    cy.contains('button', 'Запросити').first().click();
    cy.location('pathname').should('eq', '/login');
  });
});
