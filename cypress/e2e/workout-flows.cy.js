describe('FORMA, seguimiento de entrenamientos', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.contains('h2', 'Elige tu próximo').should('be.visible');
  });

  it('lista los entrenamientos obtenidos desde el servicio REST', () => {
    cy.contains('Cardio en intervalos').should('be.visible');
    cy.contains('Fuerza de cuerpo completo').should('be.visible');
    cy.contains('Movilidad esencial').should('be.visible');
  });

  it('filtra entrenamientos por categoría', () => {
    cy.get('.filter-button').contains(/^Fuerza$/).click();
    cy.contains('Fuerza de cuerpo completo').should('be.visible');
    cy.contains('Cardio en intervalos').should('not.exist');
  });

  it('muestra los ejercicios y datos del detalle GraphQL', () => {
    cy.get('button[aria-label="Ver detalles de Cardio en intervalos"]').click();
    cy.get('[role="dialog"]').contains('h2', 'Cardio en intervalos').should('be.visible');
    cy.contains('Saltos de cuerda').should('be.visible');
    cy.contains('320').should('be.visible');
  });

  it('marca las rutinas listas y termina el plan de forma explícita', () => {
    cy.get('button[aria-label="Seleccionar Fuerza de cuerpo completo"]').click();
    cy.get('.selection-summary').contains('button', /^Listo/).click();
    cy.get('#plan-heading').should('be.visible');
    cy.get('#mi-plan').contains('Fuerza de cuerpo completo').should('be.visible');
    cy.get('button[aria-label="Marcar Fuerza de cuerpo completo como listo"]').click();
    cy.contains('Rutina lista').should('be.visible');
    cy.get('.finish-day-button').should('be.enabled').click();
    cy.contains('Plan terminado').should('be.visible');
    cy.get('.reset-plan-button').should('be.enabled').click();
    cy.get('button[aria-label="Seleccionar Cardio en intervalos"]').click();
    cy.get('.selection-summary').contains('button', /^Listo/).click();
    cy.get('#mi-plan').contains('Cardio en intervalos').should('be.visible');
  });

  it('abre el informe con indicadores y gráficos del avance', () => {
    cy.get('button.nav-link').contains(/^Informe$/).click();
    cy.get('#report-title').should('be.visible');
    cy.get('[aria-label="Progreso del plan: 0 por ciento"]').should('be.visible');
    cy.get('[aria-label="Progreso del plan por categoría"]').should('be.visible');
    cy.get('.report-metric').first().should('contain', 'RUTINAS DISPONIBLES').and('contain', '4');
    cy.contains('Tu primera sesión empieza cuando tú quieras.').should('be.visible');
  });

  it('vuelve del informe al panel Mi plan', () => {
    cy.get('button.nav-link').contains(/^Informe$/).click();
    cy.get('#report-title').should('be.visible');
    cy.get('button.nav-link').contains(/^Mi plan/).click();
    cy.get('#plan-heading').should('be.visible');
  });
});
