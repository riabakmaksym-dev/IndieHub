import { mount } from 'cypress/react';
import Footer from '../../src/components/Footer';

describe('Footer component', () => {
  it('відображає копірайт та опис платформи', () => {
    mount(<Footer />);

    cy.get('footer').should('be.visible');
    cy.get('footer').should('contain.text', 'IndieHub');
    cy.get('footer').should('contain.text', 'Платформа для пошуку учасників та створення команд інді-ігор');
  });
});
