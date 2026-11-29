import { mount } from 'cypress/react';
import { MemoryRouter } from 'react-router-dom';
import Header from '../../src/components/Header';
import { AuthContext } from '../../src/context/AuthContext';

describe('Header component', () => {
  it('відображає логотип та посилання для гостя', () => {
    mount(
      <MemoryRouter>
        <AuthContext.Provider value={{ user: null, isAuthenticated: false, logout: () => {} }}>
          <Header />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    cy.contains('IndieHub').should('be.visible');
    cy.contains('a', 'Головна').should('be.visible');
    cy.contains('a', 'Знайти учасників').should('be.visible');
    cy.contains('a', 'Мої команди').should('be.visible');

    cy.contains('a', 'Увійти').should('be.visible');
    cy.contains('a', 'Реєстрація').should('be.visible');
  });

  it('відображає кнопку створення команди та аватар для авторизованого користувача', () => {
    const logout = cy.stub().as('logoutHandler');

    mount(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            user: { username: 'MaxRyabak' },
            isAuthenticated: true,
            logout
          }}
        >
          <Header />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    cy.contains('a', '+ Створити команду').should('be.visible');
    cy.contains('MA').should('be.visible');
    cy.contains('button', 'Вийти').click();
    cy.get('@logoutHandler').should('have.been.calledOnce');
  });
});
