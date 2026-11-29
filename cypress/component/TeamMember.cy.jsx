import { mount } from 'cypress/react';
import TeamMember from '../../src/components/TeamMember';

describe('TeamMember component', () => {
  it('відображає дані учасника та бейдж керівника', () => {
    mount(
      <TeamMember
        name="Максим Рябак"
        role="Тімлід / C# Розробник"
        initials="МР"
        isOwner={true}
      />
    );

    cy.contains('h4', 'Максим Рябак').should('be.visible');
    cy.contains('Тімлід / C# Розробник').should('be.visible');
    cy.contains('МР').should('be.visible');
    cy.contains('Керівник').should('be.visible');
  });

  it('не показує бейдж керівника для звичайного учасника', () => {
    mount(
      <TeamMember
        name="Олена Петренко"
        role="2D-художник"
        initials="ОП"
        isOwner={false}
      />
    );

    cy.contains('h4', 'Олена Петренко').should('be.visible');
    cy.contains('Керівник').should('not.exist');
  });
});
