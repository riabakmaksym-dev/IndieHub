import { mount } from 'cypress/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../../src/components/ProtectedRoute';
import { AuthContext } from '../../src/context/AuthContext';

describe('ProtectedRoute component', () => {
  it('відображає повідомлення завантаження коли стан сесії визначається', () => {
    mount(
      <MemoryRouter>
        <AuthContext.Provider value={{ isAuthenticated: false, loading: true }}>
          <ProtectedRoute>
            <div>Захищений контент</div>
          </ProtectedRoute>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    cy.contains('Завантаження сесії...').should('be.visible');
    cy.contains('Захищений контент').should('not.exist');
  });

  it('відображає дочірній компонент якщо користувач авторизований', () => {
    mount(
      <MemoryRouter>
        <AuthContext.Provider value={{ isAuthenticated: true, loading: false }}>
          <ProtectedRoute>
            <div data-testid="protected-content">Захищений контент</div>
          </ProtectedRoute>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    cy.get('[data-testid="protected-content"]').should('be.visible');
  });

  it('перенаправляє на сторінку входу якщо користувач не авторизований', () => {
    mount(
      <MemoryRouter initialEntries={['/protected']}>
        <AuthContext.Provider value={{ isAuthenticated: false, loading: false }}>
          <Routes>
            <Route
              path="/protected"
              element={
                <ProtectedRoute>
                  <div>Секретний кабінет</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Сторінка входу</div>} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    cy.contains('Секретний кабінет').should('not.exist');
    cy.contains('Сторінка входу').should('be.visible');
  });
});
