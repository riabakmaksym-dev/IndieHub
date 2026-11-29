import { mount } from 'cypress/react';
import FilterPanel from '../../src/components/FilterPanel';

describe('FilterPanel component', () => {
  it('відображає селекти фільтрації та скидання', () => {
    const onChange = cy.stub().as('changeHandler');
    const onReset = cy.stub().as('resetHandler');

    mount(
      <FilterPanel
        filters={{ genre: 'RPG', engine: 'Unity', role: '', status: '' }}
        onChange={onChange}
        onReset={onReset}
      />
    );

    cy.get('select').should('have.length', 4);
    cy.get('select').first().should('have.value', 'RPG');

    cy.get('select').first().select('Екшн');
    cy.get('@changeHandler').should('have.been.calledWith', {
      genre: 'Екшн',
      engine: 'Unity',
      role: '',
      status: ''
    });

    cy.contains('button', 'Скинути фільтри').click();
    cy.get('@resetHandler').should('have.been.calledOnce');
  });
});
