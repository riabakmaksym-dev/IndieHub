import { mount } from 'cypress/react';
import Button from '../../src/components/Button';

describe('Button component', () => {
  it('відображає текст та обробляє клік', () => {
    const onClick = cy.stub().as('clickHandler');
    mount(<Button onClick={onClick}>Створити</Button>);

    cy.get('button').should('contain.text', 'Створити');
    cy.get('button').click();
    cy.get('@clickHandler').should('have.been.calledOnce');
  });

  it('підтримує атрибут type та додатковий className', () => {
    mount(<Button type="submit" className="custom-class">Відправити</Button>);

    cy.get('button').should('have.attr', 'type', 'submit');
    cy.get('button').should('have.class', 'custom-class');
  });
});
