describe('Профіль користувача та реєстрація у каталозі спеціалістів', () => {
  it('редагує профіль, публікує та оновлює анкету спеціаліста, і відображає створені команди в профілі', () => {
    cy.resetAppState();
    const uid = Date.now();
    const username = `SpecDev_${uid}`;
    const email = `spec_${uid}@example.com`;
    const teamTitle = `Profile Team ${uid}`;

    cy.registerViaUI({ username, email, password: 'password123' });

    cy.get('header a[href="/profile"]').click();
    cy.location('pathname').should('eq', '/profile');
    cy.contains('h1', 'Налаштування профілю').should('be.visible');
    cy.contains('Вас ще не запросили до інших команд і ви ще не створили власну.').should('be.visible');

    cy.get('textarea[placeholder*="Розкажіть про свій досвід"]').clear().type('Розробник ігор на Godot та Blender.');
    cy.get('input[placeholder="Нова навичка..."]').type('Blender');
    cy.contains('button', '+ Додати').click();
    cy.contains('span', 'Розробка ✕').click();
    cy.get('select').select('Геймдизайнер');
    cy.contains('button[type="submit"]', 'Зберегти профіль').click();

    cy.contains('✓ Дані профілю успішно збережено!').should('be.visible');

    cy.reload();
    cy.get('textarea[placeholder*="Розкажіть про свій досвід"]').should('have.value', 'Розробник ігор на Godot та Blender.');
    cy.contains('span', 'Blender').should('be.visible');
    cy.get('select').should('have.value', 'Геймдизайнер');

    cy.contains('button', 'Зареєструватися як спеціаліст').click();
    cy.contains('Опубліковано').should('be.visible');
    cy.contains('button', 'Оновити мою анкету в каталозі спеціалістів').should('be.visible');

    cy.get('header').contains('a', 'Знайти учасників').click();
    cy.location('pathname').should('eq', '/developers');
    cy.contains(username).should('be.visible');

    cy.contains('button', 'Зареєструватися як спеціаліст').click();
    cy.contains('h2', 'Анкета спеціаліста').should('be.visible');
    cy.get('input[placeholder*="Unity, C#, Blender"]').clear().type('Blender, Godot');
    cy.get('form select').eq(1).select('Шукає проєкт');
    cy.contains('button[type="submit"]', 'Опублікувати анкету').click();

    cy.contains('Вас успішно зареєстровано як спеціаліста!').should('be.visible');
    cy.contains(username)
      .parents('div')
      .filter((_, el) => el.querySelector('button'))
      .first()
      .should('contain.text', 'Шукає проєкт')
      .and('contain.text', 'Godot');

    cy.get('header').contains('a', '+ Створити команду').click();
    cy.get('input[placeholder="Назва команди або гри..."]').type(teamTitle);
    cy.get('select').eq(0).select('RPG');
    cy.get('select').eq(1).select('Godot');
    cy.contains('button[type="submit"]', 'Створити команду').click();
    cy.location('pathname', { timeout: 10000 }).should('eq', '/teams');

    cy.get('header a[href="/profile"]').click();
    cy.contains('Мої проєкти та команди').should('be.visible');
    cy.contains(teamTitle).should('be.visible');
    cy.contains('👑 Власник (Тімлід)').should('be.visible');
    cy.contains(teamTitle)
      .parent()
      .parent()
      .contains('a', 'Переглянути')
      .click();

    cy.location('pathname').should('match', /^\/teams\/\d+$/);
    cy.contains('h1', teamTitle).should('be.visible');
  });
});
