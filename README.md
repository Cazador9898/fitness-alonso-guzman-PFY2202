# getiomark Fit | PFY2202, Experiencia 3, Semana 8

**Autor:** Alonso Guzmán · **Entrega:** evaluación sumativa de Desarrollo Frontend II.

Getiomark es una aplicación React que ahora abre con **getiomark Fit**, un módulo de seguimiento de entrenamientos. Las secciones antiguas de inventario, librería y agencia de viajes siguen accesibles desde el menú. La interfaz es responsive y permite buscar y filtrar 10 rutinas ficticias, guardar planes, consultar detalles con ejercicios/repeticiones/calorías estimadas, marcar cada ejercicio y registrar sesiones terminadas. El avance se guarda en `localStorage` del navegador.

## Ejecución local con REST y GraphQL reales (mock)

Requiere Node.js 22 y npm. Abre la carpeta `getiomark` en Visual Studio Code:

```powershell
npm install
npm run dev
```

Abre `http://localhost:5173/`. Se inician dos servicios locales: Vite (`:5173`) y el backend Node mock (`:3001`). El frontend consulta **GET `/api/entrenamientos`** y **POST `/graphql`** (GraphQL real mediante el paquete `graphql`) para obtener los detalles.

Ejemplo de consulta REST en navegador: `http://localhost:3001/api/entrenamientos`.

Ejemplo de consulta GraphQL en PowerShell:

```powershell
$body = @{
  query = 'query DetalleEntrenamiento($id: ID!) { entrenamiento(id: $id) { titulo caloriasQuemadas ejercicios { nombre series repeticiones } } }'
  variables = @{ id = 'cardio-express' }
} | ConvertTo-Json -Depth 5
Invoke-RestMethod -Uri 'http://localhost:3001/graphql' -Method Post -Body $body -ContentType 'application/json'
```

## Pruebas exigidas para Semana 8

| Comando | Objetivo |
| --- | --- |
| `npm run lint` | ESLint para comprobar la calidad del código. |
| `npm run test:legacy` | Pruebas antiguas y smoke tests del backend REST fitness (node:test). |
| `npm test` | Jest + React Testing Library + MSW; genera reporte de cobertura. |
| `npm run dev:web` | Inicia Vite únicamente, útil para las E2E interceptadas. |
| `npm run test:e2e` | Cypress en modo automático. Abrir otra terminal con Vite activo. |
| `npm run test:e2e:open` | Abre la UI de Cypress para ejecutar los flujos. |
| `npm run build` | Compila para servidor convencional. |
| `npm run build:pages` | Compila para GitHub Pages con snapshots JSON y base del repo. |

Jest utiliza `jest.config.cjs` con umbral de **70% en Stmts, Funcs y Lines**, medido sobre el módulo **Fitness de la Semana 8**: sus páginas, interfaz compartida, contexto, cliente API y utilidades. Los módulos de viajes, libros e inventario son entregas históricas y tienen sus propios tests. La pauta asigna la puntuación superior a un **90% de cobertura**; el umbral programado de 70% reproduce el mínimo solicitado por las instrucciones, no afirma un porcentaje realmente obtenido.

El reporte se obtiene tras `npm test` en `coverage/lcov-report/index.html`. Las pruebas de Jest usan MSW para interceptar las solicitudes REST y GraphQL; no requieren levantar Node. Las E2E de Cypress usan `cy.intercept` y simulan navegación, filtros, guardar favoritos, consulta GraphQL, registro de rutina y recuperación de errores. Hay **7 casos E2E fitness nuevos** y se mantienen 7 casos de viajes.

## GitHub Pages: funcionamiento asegurado por diseño

**Repositorio solicitado en la pauta:** `fitness-alonso-guzman-PFY2202`. La carpeta del proyecto se llama `getiomark` y su título público es **getiomark Fit**.

GitHub Pages no puede ejecutar servidores Node ni GraphQL. Para que las páginas y el detalle se puedan ver desde cualquier navegador, el flujo de compilación ejecuta `scripts/sync-mock.mjs` y genera `public/mock/entrenamientos.json` y `public/mock/detalles-entrenamientos.json`. La app publicada usa `fetch` para consultar estos **snapshots**; **no deben describirse como peticiones a un servidor GraphQL público**. El backend REST/GraphQL sí es ejecutable localmente para evaluarlo.

La aplicación utiliza **HashRouter en producción Pages** para que las páginas internas no devuelvan 404 cuando se recarga, mientras que localmente mantiene BrowserRouter. `vite.config.js` toma la base del nombre del repositorio desde `GITHUB_REPOSITORY`. El workflow `.github/workflows/deploy.yml` compila y publica `dist` a GitHub Pages; además ejecuta `scripts/check-pages.mjs` para validar que se generaron los archivos, los datos y la base correcta.

### Pasos para publicar

1. Crea en GitHub un repositorio público con nombre **`fitness-alonso-guzman-PFY2202`**.
2. Copia todos los archivos de `getiomark/` a la raíz del repositorio, incluso `.github/`, sin borrar su carpeta `.git`.
3. Ejecuta en la terminal del repositorio:

```powershell
git add -A
git commit -m "Semana 8 - Getiomark Fit, REST, GraphQL, Jest y Cypress"
git push origin main
```

4. En GitHub abre **Settings > Pages > Build and deployment > Source > GitHub Actions**.
5. Revisa en **Actions** dos tareas: `Compilar y publicar GitHub Pages` y `Jest, RTL, MSW, ESLint y Cypress`. La publicación se ha separado de las pruebas para que un fallo en una prueba no deje la web en blanco; las fallas de pruebas siguen siendo visibles y deben corregirse antes de entregar.
6. La URL prevista es `https://cazador9898.github.io/fitness-alonso-guzman-PFY2202/`. Se vuelve válida después de que GitHub publique correctamente.

Si usas otro nombre de repositorio, GitHub Actions adapta automáticamente el `base` de Vite. No subas `node_modules`, `dist` ni `coverage` a GitHub. Los archivos se compilan automáticamente durante la publicación.

## Rutas

| Sección | Ruta local | Ruta GitHub Pages |
| --- | --- | --- |
| Fitness (inicio) | `/` o `/fitness` | `/#/` o `/#/fitness` |
| Detalle de rutina | `/fitness/entrenamiento/:id` | `/#/fitness/entrenamiento/:id` |
| Viajes | `/viajes` | `/#/viajes` |
| Destino | `/viajes/destino/:id` | `/#/viajes/destino/:id` |
| Librería | `/libreria` | `/#/libreria` |
| Inventario | `/inventario` | `/#/inventario` |

En Pages, antepone a estas rutas la base completa de la web publicada: `https://cazador9898.github.io/fitness-alonso-guzman-PFY2202/`.

## Archivos principales de esta entrega

```text
getiomark/
├─ .github/workflows/deploy.yml        # QA y despliegue independientes
├─ public/mock/entrenamientos.json     # REST estático para Pages
├─ public/mock/detalles-entrenamientos.json # resultado GraphQL simulado en Pages
├─ server/data/fitness.json            # datos ficticios de ejemplo
├─ server/fitness-graphql.mjs          # esquema GraphQL real local
├─ server/mock-api.mjs                 # GET REST y POST GraphQL en Node
├─ src/pages/FitnessCatalog.jsx       # listado, búsqueda, filtros, favoritos
├─ src/pages/FitnessDetail.jsx        # ejercicio y registro de progreso
├─ src/context/FitnessContext.jsx     # estado persistente local
├─ src/services/fitnessApi.js         # REST, GraphQL, caché, timeout, errores
├─ src/utils/fitness.js               # reglas puras
├─ src/styles/fitness.css             # CSS responsive
├─ tests/jest/fitness*.test.*         # Jest + RTL + MSW
├─ tests/fitness-server.test.js        # verificación API REST local
├─ cypress/e2e/fitness.cy.js          # 7 pruebas E2E nuevas
├─ scripts/build-pages.mjs            # build Windows/Linux/macOS
└─ ENTREGA_SEMANA8.md                 # criterios y evidencias
```

**Datos:** ejemplos académicos ficticios y estimaciones energéticas ilustrativas, no instrucciones médicas ni sesiones personalizadas.
