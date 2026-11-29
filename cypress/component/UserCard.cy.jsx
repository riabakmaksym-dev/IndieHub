import { mount } from 'cypress/react';
import UserCard from '../../src/components/UserCard';

describe('UserCard component', () => {
  it('відображає інформацію про розробника та обробляє клік запрошення', () => {
    const onInvite = cy.stub().as('inviteHandler');

    mount(
      <UserCard
        id="dev-1"
        initials="МР"
        username="@max_dev"
        name="Максим Рябак"
        role="Програміст"
        projects={4}
        roles={['Програміст', 'Геймдизайнер']}
        skills={['Unity', 'C#', 'Godot']}
        rating={95}
        availability="Вільний"
        onInvite={onInvite}
        isInvited={false}
      />
    );

    cy.contains('Максим Рябак').should('be.visible');
    cy.contains('МР').should('be.visible');
    cy.contains('Програміст •').should('be.visible');
    cy.contains('Вільний').should('be.visible');
    cy.contains('4').should('be.visible');
    cy.contains('Геймдизайнер').should('be.visible');
    cy.contains('Unity').should('be.visible');
    cy.contains('95').should('be.visible');

    cy.contains('button', 'Запросити').click();
    cy.get('@inviteHandler').should('have.been.calledOnce');
  });

  it('відображає неактивну кнопку коли спеціаліста вже запрошено', () => {
    mount(
      <UserCard
        username="@test_dev"
        isInvited={true}
      />
    );

    cy.contains('button', '✓ Запрошено').should('be.disabled');
  });
});
