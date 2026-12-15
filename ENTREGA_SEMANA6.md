# Entrega Semana 6: Desarrollo Frontend II (PFY2202)

Estudiante: Alonso Guzmán
Proyecto: getiomark, agencia de viajes
Actividad: Experiencia 3, Semana 6, Evaluación Formativa 4

## Objetivo

En esta actividad se continuó el desarrollo de la agencia de viajes de la Semana 5. La mejora principal fue agregar pruebas unitarias y de integración de componentes para comprobar la navegación, las consultas al backend mock y las interacciones del usuario. No se eliminó ninguna funcionalidad existente del proyecto.

## Tecnologías

- Jest 29: ejecución de pruebas, validación de resultados y generación de cobertura.
- React Testing Library: comprobación del comportamiento observable en pantalla.
- Mock Service Worker (MSW): simulación de respuestas HTTP REST y GraphQL, sin iniciar el servidor Node durante las pruebas.
- React Router: navegación del catálogo a un destino específico en pruebas de integración.
- Babel y jsdom: transformación de JSX y simulación del navegador para Jest.

## Pruebas implementadas

| Archivo | Objetivo |
| --- | --- |
| `tests/jest/travelUtils.test.js` | Filtros, disponibilidad, precios y no mutación de datos |
| `tests/jest/travelApi.msw.test.js` | GET REST, POST GraphQL, caché, reintentos y errores HTTP |
| `tests/jest/travelFlow.test.jsx` | Navegación, filtros, selección de vuelo/hotel, cotización, carga y errores |
| `tests/jest/travelUi.test.jsx` | Indicadores de carga, alertas y botones de reintento |
| `tests/jest/bookApi.msw.test.js` | Respuestas mock REST de la librería anterior |
| `tests/jest/mocks/handlers.js` | Todas las rutas HTTP de backend usadas por las secciones del proyecto |

## Medición de cobertura

En `jest.config.cjs` se configuró un umbral mínimo del 50% en cada indicador solicitado:

- Sentencias ejecutadas (Stmts): 50% o más.
- Funciones ejecutadas (Funcs): 50% o más.
- Líneas de código ejecutadas (Lines): 50% o más.

El porcentaje se mide sobre el módulo de agencia de viajes de esta experiencia: páginas, contexto, componentes, cliente HTTP y utilidades. Se excluyen las secciones históricas de supermercado y librería del cálculo de esta entrega; sus pruebas anteriores se mantienen por separado.

El informe real se genera ejecutando `npm test`. La herramienta detiene el proceso si una de las tres métricas resulta inferior al 50%. Es necesario conservar el resultado de la consola o hacer una captura para acreditar los porcentajes obtenidos. No se incluyen cifras estimadas o no verificadas.

## Instrucciones para demostrar el proyecto

Desde la carpeta getiomark ejecutar:

```bash
npm install
npm test
npm run test:legacy
npm run build
```

Para visualizar el resultado de la cobertura abrir `coverage/lcov-report/index.html` en el navegador. En GitHub se ejecutan las pruebas y se adjunta un artefacto `reporte-cobertura-getiomark-semana6` en la sección Actions.

Para probar la agencia de viajes con el backend REST/GraphQL real de práctica:

```bash
npm run dev
```

Luego abrir `http://localhost:5173/` y seleccionar un destino. Las respuestas de MSW se utilizan solo en Jest; el sitio normal mantiene sus APIs anteriores.

## Entrega GitHub

La instrucción de la Semana 6 solicita un repositorio con el formato `pruebas-unitarias-nombre-apellido-siglaCurso`. El nombre sugerido es `pruebas-unitarias-alonso-guzman-PFY2202`. Para no perder el historial, también puede actualizarse el repositorio existente y renombrarlo mediante GitHub Settings.

Archivo de publicación: `.github/workflows/deploy.yml`, incluye pruebas con `node:test`, Jest y cobertura antes de compilar y publicar GitHub Pages.
