# Entrega Semana 7 | PFY2202 | Garantizando la calidad en componentes frontend

Estudiante: Alonso Guzmán. Proyecto: **getiomark, agencia de viajes**. Entrega de evaluación formativa, Experiencia 3, Semana 7.

## Propósito y alcance

Esta entrega parte de la Semana 6 y mantiene las funcionalidades de la agencia de viajes creada en la Semana 5: destinos mediante REST, vuelos y hoteles mediante GraphQL, búsqueda, filtros, selección y cotización de demostración. El enfoque está en automatizar pruebas y controlar la calidad del frontend. No se realizaron cambios funcionales en el inventario ni la librería de las semanas antiguas.

## Correspondencia con el enunciado

| Requisito | Archivo o implementación | Cómo verificar |
| --- | --- | --- |
| Jest (15 pts en pauta) | `jest.config.cjs`, `tests/jest/*.test.*` | `npm test` |
| React Testing Library (15 pts) | `tests/jest/travelFlow.test.jsx`, `travelWeek7.test.jsx`, `travelUi.test.jsx` | `npm test` |
| MSW para backend | `tests/jest/mocks/handlers.js`, `server.js` | `npm test`, sin levantar backend |
| Al menos 60% en Stmts, Funcs y Lines (20 pts en pauta) | `jest.config.cjs`: `coverageThreshold.global = 60` | Revisar las tres métricas del reporte de cobertura |
| Cypress E2E (20 pts) | `cypress.config.cjs`, `cypress/e2e/viajes.cy.js` | `npm run test:e2e` |
| Al menos 4 casos E2E (30 pts) | Siete casos en `cypress/e2e/viajes.cy.js` | `npm run test:e2e` |
| Linting (descripción de actividad) | `eslint.config.js` | `npm run lint` |

**Importante**: la consigna exige 60% como mínimo en Stmts, Funcs y Lines. La pauta menciona 90% en el descriptor superior de cobertura. El proyecto configura un bloqueo a 60% y muestra los porcentajes reales únicamente tras ejecutar Jest. No se incluyen cifras de cobertura inventadas.

La medición corresponde a estos seis archivos del módulo de viajes, definidos en `collectCoverageFrom`:

- `src/pages/TravelCatalog.jsx`
- `src/pages/TravelDetail.jsx`
- `src/components/TravelUi.jsx`
- `src/context/TravelContext.jsx`
- `src/services/travelApi.js`
- `src/utils/travel.js`

Las funcionalidades del supermercado y de la librería proceden de otras semanas y permanecen fuera del denominador de Jest. Sus pruebas anteriores se mantienen en `tests/` con `npm run test:legacy`.

## Siete pruebas E2E entregadas

1. **Ingreso**: muestra los destinos provenientes de REST y comprueba dos ciudades.
2. **Búsqueda**: filtra por “cusco” y recupera el listado original.
3. **Continente**: filtra Europa y restaura todos los destinos.
4. **Detalle**: navega a Cusco y comprueba la variable `destinoId` enviada a GraphQL.
5. **Cotización**: selecciona vuelo y hotel, obtiene un total y prepara itinerario sin efectuar compras.
6. **Error REST**: simula HTTP 500, revisa el mensaje y reintenta correctamente.
7. **Error GraphQL**: simula HTTP 500, revisa el mensaje y recupera vuelos y hoteles.

Los E2E usan `cy.intercept` para hacer deterministas las respuestas del backend. En cambio, MSW intercepta la API durante las pruebas de Jest/RTL, como exige la consigna. Los dos tipos de pruebas operan contra las mismas estructuras de datos de ejemplo, pero su tecnología de interceptación es diferente.

## Ejecutar en Windows con Visual Studio Code

Requisitos: Node.js 22, npm y un navegador compatible. Descomprime el ZIP y abre la carpeta `getiomark` en la terminal.

```powershell
npm install
npm run lint
npm test
npm run test:legacy
npm run dev:web
```

Abre una **segunda terminal** en la misma carpeta y ejecuta:

```powershell
npm run test:e2e
```

Para visualizar Cypress interactivamente, usa `npm run test:e2e:open` con Vite iniciado. Para la versión completa REST/GraphQL sin intercepciones de Cypress, inicia `npm run dev` (frontend y servidor Node).

El informe legible de Jest se genera en `coverage/lcov-report/index.html`. Para cumplir con el requisito hay que observar que las filas **Stmts**, **Funcs** y **Lines** alcancen, cada una, un valor igual o superior al 60%. Jest falla si cualquiera no llega.

## Publicación y pruebas continuas

Sube el proyecto a un repositorio con el nombre exigido por la consigna:

`pruebas-e2e-alonso-guzman-PFY2202`

El workflow `.github/workflows/deploy.yml` ejecuta ESLint, las pruebas históricas, Jest con cobertura, las siete E2E de Cypress y la compilación Vite. Si alguna etapa falla, la publicación se detiene. La evidencia de cobertura se puede descargar de la ejecución en **Actions > Artifacts**. En **Settings > Pages**, selecciona **GitHub Actions** como fuente de publicación.

GitHub Pages sirve solamente el frontend estático con snapshots JSON: no ejecuta el servidor Node ni responde consultas GraphQL reales. Para demostrar integración REST/GraphQL auténtica, usa `npm run dev` localmente.

## Consideraciones de evaluación

- Los tests y umbrales quedaron programados, pero deben ejecutarse en un entorno con las dependencias npm instaladas para verificar que los resultados reales cumplen la pauta.
- Para presentar el proyecto, muestra la terminal con `npm test`, los porcentajes de cobertura, la terminal con `npm run test:e2e`, el archivo Cypress y el estado verde del workflow en GitHub.
