import { mount } from 'cypress/react';
import Input from '../../src/components/Input';

describe('Input component', () => {
  it('відображає лейбл, плейсхолдер та приймає введення тексту', () => {
    const onChange = cy.stub().as('changeHandler');
    mount(
      <Input
        label="Електронна пошта"
        placeholder="name@example.com"
        value=""
        onChange={onChange}
      />
    );

    cy.contains('label', 'Електронна пошта').should('be.visible');
    cy.get('input').should('have.attr', 'placeholder', 'name@example.com');
    cy.get('input').type('test@example.com');
    cy.get('@changeHandler').should('have.been.called');
  });

  it('підтримує атрибути disabled та required', () => {
    mount(
      <Input
        label="Пароль"
        type="password"
        required
        disabled
      />
    );

    cy.get('input').should('have.attr', 'type', 'password');
    cy.get('input').should('have.attr', 'required');
    cy.get('input').should('be.disabled');
  });
});
