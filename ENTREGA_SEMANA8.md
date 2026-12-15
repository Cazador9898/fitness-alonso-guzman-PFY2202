# Informe de entrega: Semana 8 | getiomark Fit

Estudiante: Alonso Guzmán. Asignatura: Desarrollo Frontend II (PFY2202). Evaluación sumativa, Experiencia 3, Semana 8.

## Requisitos y dónde observarlos

| Requisito de la pauta | Implementación | Evidencia |
| --- | --- | --- |
| Frontend de entrenamientos (20 puntos) | `src/pages/FitnessCatalog.jsx`, `FitnessDetail.jsx`, `src/context/FitnessContext.jsx` | Elegir rutina, ver ejercicios y registrar sesión; adaptación móvil. |
| Jest (10 puntos) | `jest.config.cjs`, `tests/jest/fitness*.test.*` | `npm test`. |
| React Testing Library (10 puntos) | `tests/jest/fitnessFlow.test.jsx`, `fitnessProgress.test.jsx`, `fitnessUi.test.jsx` | Pruebas del DOM, formularios, eventos y estado persistente. |
| Cobertura del código (25 puntos) | `jest.config.cjs` limita el conjunto al módulo Fitness y exige >=70% en Stmts/Funcs/Lines. | Informe `coverage/lcov-report/index.html`; la rúbrica reserva el nivel superior para 90%. |
| Cypress (10 puntos) | `cypress.config.cjs`, `cypress/e2e/fitness.cy.js` | `npm run test:e2e` con Vite activo. |
| Al menos 4 E2E (25 puntos) | **7 pruebas nuevas de fitness** | Casos enumerados más abajo. |
| Integración REST / GraphQL | `server/mock-api.mjs`, `server/fitness-graphql.mjs`, `src/services/fitnessApi.js` | GET `/api/entrenamientos`, POST `/graphql` local con variables `id`. |
| MSW | `tests/jest/mocks/handlers.js` | Respuestas simuladas para fitness, viajes y librería en Jest. |
| Linting | `eslint.config.js` | `npm run lint`. |
| GitHub Pages | `.github/workflows/deploy.yml`, `vite.config.js`, `scripts/sync-mock.mjs` | Publicación del build compilado, snapshots estáticos y HashRouter. |

**Aclaración sobre la cobertura:** La consigna exige al menos 70% en sentencias, funciones y líneas. La rúbrica adjudica nivel máximo al 90%. El umbral de Jest está establecido en 70%, pero el resultado medido debe comprobarse tras instalar dependencias y ejecutar las pruebas. No se certifica de antemano un porcentaje no medido. El denominador corresponde a los seis archivos Fitness especificados en `collectCoverageFrom` y se informa explícitamente, mientras los módulos históricos conservan pruebas separadas.

## Pruebas Cypress de Semana 8

1. Carga del catálogo fitness desde REST y sus 10 entrenamientos.
2. Búsqueda por nombre y filtrado por categoría, con restitución de la lista.
3. Guardado de favoritos, visualización de Mis planes y persistencia tras recarga.
4. Navegación al detalle y comprobación de la variable `id` en la consulta GraphQL.
5. Marcado de ejercicios, llegada al 100% y registro de sesión con reinicio de ejercicios.
6. Simulación de error REST HTTP 500 y recuperación mediante botón de reintento.
7. Simulación de error GraphQL HTTP 500 y reintento en la vista de detalle.

Las E2E usan `cy.intercept` para aislar el frontend del backend; Jest utiliza MSW para pruebas unitarias e integradas, no son sustitutos de la API real local. Las anteriores siete pruebas de viajes se conservan y se adaptaron a `/viajes` porque `/` ahora es Fitness.

## GitHub Pages y limitación del alojamiento

GitHub Pages aloja archivos estáticos y no ejecuta procesos Node. El frontend publicado consulta `mock/entrenamientos.json` y `mock/detalles-entrenamientos.json` mediante `fetch`, con apariencia y navegación funcionales; los detalles proceden de un snapshot del dataset GraphQL. Para demostrar que hay **backend mock REST y GraphQL auténtico**, iniciar `npm run dev` en local y mostrar `GET /api/entrenamientos` y `POST /graphql` en DevTools > Network. Ambas formas comparten los mismos registros ficticios.

El sitio configura `HashRouter` para rutas internas y `base` específico del repositorio al compilar para Pages. El workflow tiene un job `quality` y otro `deploy` independiente para evitar que la web quede inaccesible por fallos de pruebas. Un fallo de calidad debe investigarse aunque `deploy` figure como correcto.

Repositorio indicado por la consigna: `fitness-alonso-guzman-PFY2202`.

## Validaciones pendientes en el equipo del estudiante / CI

1. Ejecutar `npm install`, `npm run lint`, `npm test`, `npm run test:legacy`, `npm run build:pages` y `npm run test:e2e`.
2. Confirmar los valores exactos de Stmts, Funcs y Lines (mínimo 70%).
3. Comprobar los siete flujos E2E con Cypress y revisar fallas.
4. Subir los archivos, revisar Actions y abrir la URL publicada.
5. Probar la versión GitHub Pages en ordenador y móvil, abrir un detalle y registrar una sesión. Distinguir el modo Pages estático del servidor mock local.
