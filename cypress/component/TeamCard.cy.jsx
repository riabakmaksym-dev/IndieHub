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

  it('викликає onJoin при натисканні на кнопку вступу та блокує кнопку якщо користувач вже у команді', () => {
    const onJoin = cy.stub().as('joinHandler');
    mount(
      <MemoryRouter>
        <TeamCard id="42" title="Cyber Journey" onJoin={onJoin} isJoined={false} />
      </MemoryRouter>
    );

    cy.contains('button', 'Вступити').should('not.be.disabled').click();
    cy.get('@joinHandler').should('have.been.calledOnce');

    mount(
      <MemoryRouter>
        <TeamCard id="42" title="Cyber Journey" onJoin={onJoin} isJoined={true} />
      </MemoryRouter>
    );

    cy.contains('button', '✓ У команді').should('be.disabled');
  });
});
