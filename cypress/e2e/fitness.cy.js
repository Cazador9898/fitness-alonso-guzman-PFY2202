/** Semana 8: navegación + estado de la UI + integraciones REST y GraphQL simuladas. */
describe('getiomark Fit - pruebas E2E Semana 8', () => {
  beforeEach(() => {
    cy.readFile('server/data/fitness.json').then((data) => {
      cy.intercept('GET', '**/api/entrenamientos*', { statusCode:200, body:{data:data.entrenamientos,total:data.entrenamientos.length} }).as('fitnessREST');
      cy.intercept('POST', '**/graphql', (request) => {
        const workout = data.detalles.find(item => item.id === request.body?.variables?.id);
        request.reply({statusCode:200,body:{data:{entrenamiento:workout || null}}});
      }).as('fitnessGraphQL');
    });
    cy.clearLocalStorage();
  });

  it('1. inicia en fitness y muestra los entrenamientos de la API REST', () => {
    cy.visit('/');
    cy.wait('@fitnessREST').its('response.statusCode').should('eq',200);
    cy.contains('h1','Tu progreso comienza').should('be.visible');
    cy.contains('10 resultados').should('be.visible');
    cy.get('a[aria-label="Ver detalle de Cardio Express"]').should('be.visible');
  });

  it('2. busca y filtra por categoría y nivel sin perder datos', () => {
    cy.visit('/');
    cy.wait('@fitnessREST');
    cy.get('input[type="search"]').type('cardio express');
    cy.contains('1 resultados').should('be.visible');
    cy.get('a[aria-label="Ver detalle de Cardio Express"]').should('exist');
    cy.get('input[type="search"]').clear();
    cy.get('select[aria-label="Filtrar categoría"]').select('Fuerza');
    cy.get('a[aria-label="Ver detalle de Fuerza Total"]').should('exist');
    cy.get('a[aria-label="Ver detalle de Cardio Express"]').should('not.exist');
    cy.get('select[aria-label="Filtrar categoría"]').select('Todos');
    cy.contains('10 resultados').should('be.visible');
  });

  it('3. guarda favoritos y encuentra los planes guardados', () => {
    cy.visit('/');
    cy.wait('@fitnessREST');
    cy.get('button[aria-label="Guardar en mis planes: Cardio Express"]').click();
    cy.contains('button','Mis planes').click();
    cy.contains('1 resultados').should('be.visible');
    cy.get('a[aria-label="Ver detalle de Cardio Express"]').should('exist');
    cy.get('a[aria-label="Ver detalle de Fuerza Total"]').should('not.exist');
    cy.reload();
    cy.wait('@fitnessREST');
    cy.get('button[aria-label="Quitar de mis planes: Cardio Express"]').should('exist');
  });

  it('4. abre un entrenamiento y consulta el detalle real de GraphQL mock', () => {
    cy.visit('/');
    cy.wait('@fitnessREST');
    cy.get('a[aria-label="Ver detalle de Cardio Express"]').click();
    cy.wait('@fitnessGraphQL').then(({request}) => {
      expect(request.body.query).to.include('DetalleEntrenamiento');
      expect(request.body.variables.id).to.eq('cardio-express');
    });
    cy.location('pathname').should('contain','/fitness/entrenamiento/cardio-express');
    cy.contains('Ejercicios del entrenamiento').should('be.visible');
    cy.contains('220 kcal estimadas').should('exist');
  });

  it('5. completa ejercicios, registra una sesión y actualiza el progreso', () => {
    cy.visit('/fitness/entrenamiento/cardio-express');
    cy.wait('@fitnessGraphQL');
    cy.contains('button','Registrar sesión').should('be.disabled');
    cy.get('.ft-exercise').each(($exercise) => { cy.wrap($exercise).click(); });
    cy.get('[role="progressbar"]').should('have.attr','aria-valuenow','100');
    cy.contains('button','Registrar sesión').click();
    cy.contains('¡Sesión registrada!').should('be.visible');
    cy.contains('Sesiones registradas: 1').should('be.visible');
    cy.get('[role="progressbar"]').should('have.attr','aria-valuenow','0');
  });

  it('6. informa error REST 500 y permite reintentar sin perder la navegación', () => {
    cy.intercept({method:'GET',url:'**/api/entrenamientos*',times:1}, {statusCode:500,body:{error:'REST falló en prueba'}}).as('restError');
    cy.visit('/');
    cy.wait('@restError');
    cy.get('[role="alert"]').should('contain.text','REST falló en prueba');
    cy.contains('button','Reintentar consulta').click();
    cy.wait('@fitnessREST');
    cy.contains('10 resultados').should('exist');
  });

  it('7. muestra error GraphQL y vuelve a consultar los ejercicios', () => {
    cy.intercept({method:'POST',url:'**/graphql',times:1},{statusCode:500,body:{error:'GraphQL falló en prueba'}}).as('graphqlError');
    cy.visit('/fitness/entrenamiento/cardio-express');
    cy.wait('@graphqlError');
    cy.get('[role="alert"]').should('contain.text','GraphQL falló en prueba');
    cy.contains('button','Reintentar consulta').click();
    cy.wait('@fitnessGraphQL');
    cy.contains('Ejercicios del entrenamiento').should('be.visible');
  });
});
