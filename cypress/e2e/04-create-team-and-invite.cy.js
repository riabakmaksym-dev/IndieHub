describe('Створення команди та запрошення спеціалістів у команду', () => {
  it('проходить повний цикл: відсутність команди -> створення команди -> запрошення спеціаліста -> перевірка складу', () => {
    cy.resetAppState();
    const uid = Date.now();
    const username = `Lead_${uid}`;
    const email = `lead_${uid}@example.com`;
    const teamTitle = `Starlight Odyssey ${uid}`;

    cy.registerViaUI({ username, email, password: 'password123' });

    cy.get('header').contains('a', 'Знайти учасників').click();
    cy.location('pathname').should('eq', '/developers');

    cy.contains('Олена Левицька')
      .parents('div')
      .filter((_, el) => el.querySelector('button'))
      .first()
      .contains('button', 'Запросити')
      .click();

    cy.contains('h2', 'Запросити до команди').should('be.visible');
    cy.contains('У вас ще немає створеної команди').should('be.visible');
    cy.contains('a', '+ Створити команду зараз').click();
    cy.location('pathname').should('eq', '/create-team');

    cy.contains('h1', 'Створити команду').should('be.visible');
    cy.get('input[placeholder="Назва команди або гри..."]').type(teamTitle);
    cy.get('select').eq(0).select('Стратегія');
    cy.get('select').eq(1).select('Godot');
    cy.get('textarea[placeholder*="Коротко розкажіть"]').type('Покрокова космічна стратегія на Godot.');
    cy.contains('button', '2D-художник').click().should('contain.text', '✓');
    cy.get('input[placeholder="https://t.me/... або Discord"]').type(`https://t.me/starlight_${uid}`);
    cy.contains('button[type="submit"]', 'Створити команду').click();

    cy.location('pathname', { timeout: 10000 }).should('eq', '/teams');
    cy.contains(teamTitle).should('be.visible');

    cy.get('header').contains('a', 'Знайти учасників').click();
    cy.location('pathname').should('eq', '/developers');

    cy.get('select').eq(0).select('2D-художник');
    cy.get('select').eq(1).select('Photoshop');
    cy.contains('Олена Левицька').should('be.visible');

    cy.contains('Олена Левицька')
      .parents('div')
      .filter((_, el) => el.querySelector('button'))
      .first()
      .contains('button', 'Запросити')
      .click();

    cy.contains('h2', 'Запросити до команди').should('be.visible');
    cy.get('form select').select(`${teamTitle} (СТРАТЕГІЯ • GODOT)`);
    cy.get('input[placeholder*="Lead Developer"]').clear().type('Lead 2D-Artist');
    cy.contains('button[type="submit"]', 'Додати до команди').click();

    cy.contains(`Спеціаліста Олена Левицька успішно запрошено до команди "${teamTitle}"`).should('be.visible');
    cy.contains('button', '✓ Запрошено').should('be.disabled');

    cy.get('header').contains('a', 'Мої команди').click();
    cy.location('pathname').should('eq', '/teams');

    cy.contains(teamTitle)
      .closest('div')
      .parent()
      .contains('a', 'Детальніше')
      .click();

    cy.contains('h1', teamTitle).should('be.visible');
    cy.contains('Учасники команди (2)').should('be.visible');
    cy.contains(username).should('be.visible');
    cy.contains('Керівник').should('be.visible');
    cy.contains('Олена Левицька').should('be.visible');
    cy.contains('Lead 2D-Artist').should('be.visible');
  });
});
