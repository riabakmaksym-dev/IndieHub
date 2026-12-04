describe('Автентифікація: реєстрація, вхід, валідація та вихід', () => {
  beforeEach(() => {
    cy.resetAppState();
  });

  it('перевіряє валідацію форми реєстрації', () => {
    cy.visit('/register');

    cy.get('input[placeholder="Як до вас звертатися?"]').type('ValidatorUser');
    cy.get('input[placeholder="name@example.com"]').type('validator@example.com');
    cy.get('input[placeholder="Створіть пароль"]').type('password123');
    cy.get('input[placeholder="Повторіть пароль"]').type('mismatch123');
    cy.get('button[type="submit"]').click();
    cy.contains('Паролі не співпадають').should('be.visible');

    cy.get('input[placeholder="Створіть пароль"]').clear().type('12345');
    cy.get('input[placeholder="Повторіть пароль"]').clear().type('12345');
    cy.get('button[type="submit"]').click();
    cy.contains('Пароль має містити щонайменше 6 символів').should('be.visible');

    cy.get('input[placeholder="Створіть пароль"]').clear().type('password123');
    cy.get('input[placeholder="Повторіть пароль"]').clear().type('password123');
    cy.get('#terms').uncheck();
    cy.get('button[type="submit"]').click();
    cy.contains('Необхідно погодитися з умовами').should('be.visible');
  });

  it('реєструє нового користувача, зберігає сесію та виконує вихід', () => {
    const uid = Date.now();
    const username = `E2EUser_${uid}`;
    const email = `e2e_${uid}@example.com`;

    cy.registerViaUI({ username, email, password: 'password123' });

    cy.contains('h1', 'Знайдіть команду.').should('be.visible');
    cy.get('header').within(() => {
      cy.contains('a', '+ Створити команду').should('be.visible');
      cy.get('a[href="/profile"]').should('contain.text', username.slice(0, 2).toUpperCase());
      cy.contains('button', 'Вийти').should('be.visible');
      cy.contains('Увійти').should('not.exist');
    });

    cy.window().then((win) => {
      expect(win.localStorage.getItem('indiehub_token')).to.be.a('string').and.not.be.empty;
      const savedUser = JSON.parse(win.localStorage.getItem('indiehub_current_user'));
      expect(savedUser.username).to.eq(username);
    });

    cy.reload();
    cy.location('pathname').should('eq', '/');
    cy.contains('button', 'Вийти').click();
    cy.location('pathname').should('eq', '/register');

    cy.window().then((win) => {
      expect(win.localStorage.getItem('indiehub_token')).to.be.null;
      expect(win.localStorage.getItem('indiehub_current_user')).to.be.null;
    });
  });

  it('підтримує перемикання видимості пароля та відображає помилку при невірних даних входу', () => {
    cy.visit('/login');

    cy.get('input[placeholder="Введіть пароль"]').should('have.attr', 'type', 'password');
    cy.contains('button', '👁️').click();
    cy.get('input[placeholder="Введіть пароль"]').should('have.attr', 'type', 'text');
    cy.contains('button', '🙈').click();
    cy.get('input[placeholder="Введіть пароль"]').should('have.attr', 'type', 'password');

    cy.get('input[placeholder="name@example.com"]').type(`nonexistent_${Date.now()}@example.com`);
    cy.get('input[placeholder="Введіть пароль"]').type('wrongpass');
    cy.get('button[type="submit"]').click();
    cy.contains('Невірний email або пароль').should('be.visible');
    cy.location('pathname').should('eq', '/login');
  });

  it('авторизує користувача та повертає на захищений маршрут після входу', () => {
    const uid = Date.now();
    const username = `LoginTester_${uid}`;
    const email = `login_${uid}@example.com`;
    const password = 'password123';

    cy.registerViaUI({ username, email, password });
    cy.contains('button', 'Вийти').click();
    cy.location('pathname').should('eq', '/register');

    cy.visit('/profile');
    cy.location('pathname').should('eq', '/login');

    cy.get('input[placeholder="name@example.com"]').type(email);
    cy.get('input[placeholder="Введіть пароль"]').type(password);
    cy.get('button[type="submit"]').click();

    cy.location('pathname', { timeout: 10000 }).should('eq', '/profile');
    cy.contains('h1', 'Налаштування профілю').should('be.visible');
  });
});
