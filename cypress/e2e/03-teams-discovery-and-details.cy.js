describe('Каталог команд, пошук, фільтрація та сторінка деталей команди', () => {
  beforeEach(() => {
    cy.resetAppState();
    const uid = Date.now();
    cy.registerViaUI({
      username: `Explorer_${uid}`,
      email: `explorer_${uid}@example.com`,
      password: 'password123'
    });
  });

  it('шукає команди за назвою й описом та коректно обробляє порожній результат', () => {
    cy.contains('Echoes of Aether').should('be.visible');
    cy.contains('Pixel Nomads').should('be.visible');
    cy.contains('Cyber Heist').should('be.visible');

    cy.get('input[placeholder="Пошук за назвою команди або грою..."]').type('Cyber Heist');
    cy.contains('Cyber Heist').should('be.visible');
    cy.contains('Echoes of Aether').should('not.exist');

    cy.get('input[placeholder="Пошук за назвою команди або грою..."]').clear().type('Піксельна RPG');
    cy.contains('Pixel Nomads').should('be.visible');
    cy.contains('Cyber Heist').should('not.exist');

    cy.get('input[placeholder="Пошук за назвою команди або грою..."]').clear().type('НеіснуючаГраXYZ999');
    cy.contains('За вашими критеріями команд не знайдено').should('be.visible');
    cy.contains('button', 'Скинути фільтри').click();

    cy.contains('Echoes of Aether').should('be.visible');
    cy.contains('Pixel Nomads').should('be.visible');
    cy.contains('Cyber Heist').should('be.visible');
  });

  it('фільтрує команди за жанром, рушієм, роллю та статусом і скидає фільтри', () => {
    cy.get('select').eq(0).select('RPG');
    cy.contains('Pixel Nomads').should('be.visible');
    cy.contains('Echoes of Aether').should('not.exist');

    cy.contains('button', 'Скинути фільтри').click();
    cy.contains('Echoes of Aether').should('be.visible');

    cy.get('select').eq(1).select('Unity');
    cy.contains('Echoes of Aether').should('be.visible');
    cy.contains('Pixel Nomads').should('not.exist');

    cy.get('select').eq(1).select('');
    cy.get('select').eq(2).select('3D-художник');
    cy.get('select').eq(3).select('Розробка');
    cy.contains('Cyber Heist').should('be.visible');
    cy.contains('Echoes of Aether').should('not.exist');
  });

  it('відкриває сторінку Мої команди, перемикає на Усі команди та переглядає деталі вибраної команди', () => {
    cy.get('header').contains('a', 'Мої команди').click();
    cy.location('pathname').should('eq', '/teams');
    cy.contains('h1', 'Мої команди').should('be.visible');
    cy.contains('Ви ще не створили власну команду та не вступили в жодну команду.').should('be.visible');

    cy.contains('button', 'Переглянути всі команди').click();
    cy.contains('h1', 'Усі команди').should('be.visible');

    cy.contains('h3', 'Echoes of Aether')
      .closest('div')
      .parent()
      .contains('a', 'Детальніше')
      .click();

    cy.location('pathname').should('eq', '/teams/1');
    cy.contains('ПРИГОДИ • UNITY').should('be.visible');
    cy.contains('Розробка').should('be.visible');
    cy.contains('h1', 'Echoes of Aether').should('be.visible');
    cy.contains('Атмосферна пригода про забуті світи').should('be.visible');
    cy.contains('a', "Зв'язатися з командою").should('have.attr', 'href', 'https://t.me/echoes_of_aether');
    cy.contains('Учасники команди (4)').should('be.visible');
    cy.contains('Максим Рябак').should('be.visible');
    cy.contains('Керівник').should('be.visible');
  });

  it('дозволяє вступити до команди, показує її у Моїх командах та профілі', () => {
    cy.contains('h3', 'Pixel Nomads')
      .closest('div')
      .parent()
      .within(() => {
        cy.contains('button', 'Вступити').click();
      });

    cy.contains('✓ Ви успішно вступили до команди "Pixel Nomads"!').should('be.visible');

    cy.get('header').contains('a', 'Мої команди').click();
    cy.location('pathname').should('eq', '/teams');
    cy.contains('h1', 'Мої команди').should('be.visible');
    cy.contains('Pixel Nomads').should('be.visible');
    cy.contains('Echoes of Aether').should('not.exist');

    cy.contains('h3', 'Pixel Nomads')
      .closest('div')
      .parent()
      .within(() => {
        cy.contains('button', '✓ У команді').should('be.disabled');
        cy.contains('a', 'Детальніше').click();
      });

    cy.location('pathname').should('match', /^\/teams\/.+/);
    cy.contains('h1', 'Pixel Nomads').should('be.visible');
    cy.contains('button', '✓ Ви у команді').should('be.disabled');

    cy.visit('/teams/3');
    cy.contains('button', '+ Вступити до команди').click();
    cy.contains('✓ Ви успішно вступили до команди "Cyber Heist"!').should('be.visible');
    cy.contains('button', '✓ Ви у команді').should('be.disabled');
    cy.contains('Учасники команди (3)').should('be.visible');

    cy.get('header a[href="/profile"]').click();
    cy.contains('Мої проєкти та команди').should('be.visible');
    cy.contains('Pixel Nomads').should('be.visible');
    cy.contains('Cyber Heist').should('be.visible');
  });
});
