import { mount } from 'cypress/react';
import SearchBar from '../../src/components/SearchBar';

describe('SearchBar component', () => {
  it('відображає поле пошуку та викликає onSearch при сабміті', () => {
    const onChange = cy.stub().as('changeHandler');
    const onSearch = cy.stub().as('searchHandler');

    mount(
      <SearchBar
        placeholder="Пошук команд..."
        value=""
        onChange={onChange}
        onSearch={onSearch}
      />
    );

    cy.get('input').should('have.attr', 'placeholder', 'Пошук команд...');
    cy.get('input').type('Unity RPG');
    cy.get('@changeHandler').should('have.been.called');

    cy.get('button[type="submit"]').click();
    cy.get('@searchHandler').should('have.been.calledOnce');
  });
});
