import { mount } from 'cypress/react';
import { MemoryRouter } from 'react-router-dom';
import TeamCard from '../../src/components/TeamCard';

describe('TeamCard component', () => {
  it('відображає дані команди та посилання на деталі', () => {
    mount(
      <MemoryRouter>
        <TeamCard
          id="42"
          title="Cyber Journey"
          category="RPG • UNITY"
          description="Космічна кіберпанк-пригода"
          neededRole="3D-художник"
          membersCount={5}
          status="Розробка"
        />
      </MemoryRouter>
    );

    cy.contains('h3', 'Cyber Journey').should('be.visible');
    cy.contains('RPG • UNITY').should('be.visible');
    cy.contains('Космічна кіберпанк-пригода').should('be.visible');
    cy.contains('3D-художник').should('be.visible');
    cy.contains('5 учасників').should('be.visible');
    cy.contains('Розробка').should('be.visible');

    cy.contains('a', 'Детальніше ➔').should('have.attr', 'href', '/teams/42');
  });
});
