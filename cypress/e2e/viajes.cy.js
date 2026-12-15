/**
 * Getiomark | Semana 7: pruebas E2E de una agencia de viajes.
 * Cada prueba interactúa con la UI real montada en Vite.
 * cy.intercept responde a REST y GraphQL y evita dependencias externas.
 */
describe('Getiomark Viajes - flujos E2E con Cypress', () => {
  beforeEach(() => {
    cy.fixture('viajes.json').then((viajes) => {
      cy.intercept('GET', '**/api/destinos*', {
        statusCode: 200,
        body: { data: viajes.destinos, total: viajes.destinos.length },
      }).as('destinosREST');

      cy.intercept('POST', '**/graphql', (request) => {
        const id = request.body?.variables?.destinoId;
        request.reply({
          statusCode: 200,
          body: {
            data: {
              vuelos: viajes.vuelos.filter((vuelo) => vuelo.destinoId === id),
              hoteles: viajes.hoteles.filter((hotel) => hotel.destinoId === id),
            },
          },
        });
      }).as('opcionesGraphQL');
    });
  });

  it('1. lista destinos obtenidos de la API REST al ingresar', () => {
    cy.visit('/viajes');
    cy.wait('@destinosREST').its('response.statusCode').should('eq', 200);
    cy.contains('h2', 'Destinos disponibles').should('be.visible');
    cy.contains('8 resultados').should('be.visible');
    cy.get('a[aria-label="Explorar Cusco, Perú"]').should('be.visible');
    cy.get('a[aria-label="Explorar Madrid, España"]').should('be.visible');
  });

  it('2. busca por ciudad, muestra un único resultado y restaura los datos', () => {
    cy.visit('/viajes');
    cy.wait('@destinosREST');
    cy.get('input[type="search"]').type('cusco');
    cy.contains('1 resultados').should('be.visible');
    cy.get('a[aria-label="Explorar Cusco, Perú"]').should('exist');
    cy.get('a[aria-label="Explorar Madrid, España"]').should('not.exist');
    cy.get('input[type="search"]').clear();
    cy.contains('8 resultados').should('be.visible');
  });

  it('3. filtra por continente y vuelve al listado completo', () => {
    cy.visit('/viajes');
    cy.wait('@destinosREST');
    cy.get('select').select('Europa');
    cy.get('a[aria-label="Explorar Madrid, España"]').should('exist');
    cy.get('a[aria-label="Explorar París, Francia"]').should('exist');
    cy.get('a[aria-label="Explorar Cusco, Perú"]').should('not.exist');
    cy.get('select').select('Todos');
    cy.contains('8 resultados').should('be.visible');
    cy.get('a[aria-label="Explorar Cusco, Perú"]').should('exist');
  });

  it('4. navega al detalle y consulta vuelos y hoteles del destino en GraphQL', () => {
    cy.visit('/viajes');
    cy.wait('@destinosREST');
    cy.get('a[aria-label="Explorar Cusco, Perú"]').click();
    cy.wait('@opcionesGraphQL').then(({ request }) => {
      expect(request.body.variables.destinoId).to.eq('cusco');
      expect(request.body.query).to.include('OpcionesDestino');
    });
    cy.location('pathname').should('include', '/viajes/destino/cusco');
    cy.contains('Vuelos disponibles').should('be.visible');
    cy.contains('Hoteles disponibles').should('be.visible');
  });

  it('5. elige vuelo y hotel, calcula cotización y prepara el itinerario', () => {
    cy.visit('/viajes/destino/cusco');
    cy.wait('@destinosREST');
    cy.wait('@opcionesGraphQL');
    cy.get('.tv-summary-total button').should('be.disabled');
    cy.get('.tv-options-section').first().contains('button', 'Elegir vuelo').first().click();
    cy.get('.tv-options-section').eq(1).contains('button', 'Elegir hotel').first().click();
    cy.get('.tv-summary-total strong').invoke('text').should('match', /[1-9]/);
    cy.get('.tv-summary-total button').should('be.enabled').click();
    cy.get('[role="status"]').should('contain.text', 'no realiza compras');
  });

  it('6. informa fallo REST 500 y permite reintentar la consulta', () => {
    cy.intercept({ method: 'GET', url: '**/api/destinos*', times: 1 }, {
      statusCode: 500,
      body: { error: 'Error de prueba del servidor REST' },
    }).as('errorREST');
    cy.visit('/viajes');
    cy.wait('@errorREST');
    cy.get('[role="alert"]').should('contain.text', 'Error de prueba del servidor REST');
    cy.contains('button', 'Reintentar consulta').click();
    cy.wait('@destinosREST');
    cy.get('a[aria-label="Explorar Cusco, Perú"]').should('exist');
  });

  it('7. informa fallo GraphQL 500 y recupera los vuelos y hoteles al reintentar', () => {
    cy.intercept({ method: 'POST', url: '**/graphql', times: 1 }, {
      statusCode: 500,
      body: { error: 'Error de prueba del servidor GraphQL' },
    }).as('errorGraphQL');
    cy.visit('/viajes/destino/cusco');
    cy.wait('@destinosREST');
    cy.wait('@errorGraphQL');
    cy.get('[role="alert"]').should('contain.text', 'Error de prueba del servidor GraphQL');
    cy.contains('button', 'Reintentar consulta').click();
    cy.wait('@opcionesGraphQL');
    cy.contains('Vuelos disponibles').should('be.visible');
    cy.contains('Hoteles disponibles').should('be.visible');
  });
});
