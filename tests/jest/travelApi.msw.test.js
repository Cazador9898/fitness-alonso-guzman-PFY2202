import { rest } from 'msw';
import viajes from '../../server/data/viajes.json';
import { server } from './mocks/server.js';
import {
  getTravelDestinations, getDestinationOptions, resetTravelApiCache,
  TravelApiError, OPTIONS_QUERY,
} from '../../src/services/travelApi.js';

describe('REST y GraphQL simulados con MSW (sin servidor real)', () => {
  test('REST GET /api/destinos retorna destinos reales del fixture', async () => {
    const destinations = await getTravelDestinations();
    expect(destinations).toHaveLength(viajes.destinos.length);
    expect(destinations.find(d => d.id === 'madrid')).toMatchObject({ ciudad: 'Madrid', pais: 'España' });
  });

  test('la caché evita consultas repetidas y force las vuelve a solicitar', async () => {
    let calls = 0;
    server.use(rest.get('/api/destinos', (_req, res, ctx) => {
      calls += 1;
      return res(ctx.json({ data: viajes.destinos }));
    }));
    const first = await getTravelDestinations();
    expect(await getTravelDestinations()).toBe(first);
    expect(calls).toBe(1);
    await getTravelDestinations({ force: true });
    expect(calls).toBe(2);
  });

  test('deduplica las peticiones simultáneas', async () => {
    let calls = 0;
    server.use(rest.get('/api/destinos', (_req, res, ctx) => {
      calls += 1;
      return res(ctx.delay(25), ctx.json({ data: viajes.destinos }));
    }));
    const [a, b] = await Promise.all([getTravelDestinations(), getTravelDestinations()]);
    expect(a).toEqual(b);
    expect(calls).toBe(1);
  });

  test('informa HTTP 500 y permite reintentar una vez solucionada la falla', async () => {
    server.use(rest.get('/api/destinos', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Servidor en mantenimiento' }))));
    await expect(getTravelDestinations()).rejects.toThrow(/HTTP 500.*Servidor en mantenimiento/);
    server.resetHandlers();
    await expect(getTravelDestinations()).resolves.toHaveLength(viajes.destinos.length);
  });

  test('comunica HTTP 404 al usuario', async () => {
    server.use(rest.get('/api/destinos', (_req, res, ctx) => res(ctx.status(404), ctx.json({ error: 'Ruta inexistente' }))));
    await expect(getTravelDestinations()).rejects.toMatchObject({ status: 404 });
  });

  test('controla respuestas REST con estructuras incorrectas y JSON inválido', async () => {
    server.use(rest.get('/api/destinos', (_req, res, ctx) => res(ctx.json({ data: 'no-array' }))));
    await expect(getTravelDestinations()).rejects.toThrow(/lista de destinos inválida/);
    server.use(rest.get('/api/destinos', (_req, res, ctx) => res(ctx.status(200), ctx.set('Content-Type', 'application/json'), ctx.body('mal formado'))));
    await expect(getTravelDestinations()).rejects.toThrow(/JSON válidos/);
  });

  test('la petición GraphQL POST envía query y variable destinoId, y obtiene opciones filtradas', async () => {
    let queryReceived = '';
    let idReceived = '';
    server.use(rest.post('/graphql', (req, res, ctx) => {
      queryReceived = req.body.query;
      idReceived = req.body.variables.destinoId;
      return res(ctx.json({ data: {
        vuelos: viajes.vuelos.filter(v => v.destinoId === idReceived),
        hoteles: viajes.hoteles.filter(h => h.destinoId === idReceived),
      } }));
    }));
    const result = await getDestinationOptions('cusco');
    expect(OPTIONS_QUERY).toContain('hoteles(destinoId: $destinoId)');
    expect(queryReceived).toContain('query OpcionesDestino');
    expect(idReceived).toBe('cusco');
    expect(result.vuelos.length).toBeGreaterThan(0);
    expect(result.hoteles.every(h => h.destinoId === 'cusco')).toBe(true);
  });

  test('GraphQL mantiene caché independiente para cada destino', async () => {
    let calls = 0;
    server.use(rest.post('/graphql', (req, res, ctx) => {
      calls += 1;
      const id = req.body.variables.destinoId;
      return res(ctx.json({ data: {
        vuelos: viajes.vuelos.filter(v => v.destinoId === id),
        hoteles: viajes.hoteles.filter(h => h.destinoId === id),
      } }));
    }));
    await getDestinationOptions('cusco');
    await getDestinationOptions('cusco');
    await getDestinationOptions('paris');
    expect(calls).toBe(2);
    await getDestinationOptions('cusco', { force: true });
    expect(calls).toBe(3);
  });

  test('valida que se seleccione destino antes de consultar', async () => {
    await expect(getDestinationOptions('')).rejects.toBeInstanceOf(TravelApiError);
    await expect(getDestinationOptions(null)).rejects.toThrow(/destino válido/);
  });

  test('gestiona error HTTP, errores GraphQL y datos incompletos', async () => {
    server.use(rest.post('/graphql', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Servicio de vuelos caído' }))));
    await expect(getDestinationOptions('paris')).rejects.toThrow(/HTTP 500/);
    server.use(rest.post('/graphql', (_req, res, ctx) => res(ctx.json({ errors: [{ message: 'Error de consulta' }] }))));
    await expect(getDestinationOptions('paris')).rejects.toThrow(/GraphQL: Error de consulta/);
    server.use(rest.post('/graphql', (_req, res, ctx) => res(ctx.json({ data: { vuelos: [] } }))));
    await expect(getDestinationOptions('paris')).rejects.toThrow(/información incompleta/);
    server.resetHandlers();
    await expect(getDestinationOptions('paris')).resolves.toHaveProperty('hoteles');
  });

  test('maneja interrupción y errores de conexión con mensajes legibles', async () => {
    const aborted = Object.assign(new Error('Abortado'), { name: 'AbortError' });
    await expect(getTravelDestinations({ fetcher: () => Promise.reject(aborted) })).rejects.toThrow(/tardó demasiado/);
    await expect(getTravelDestinations({ fetcher: () => Promise.reject(new Error('sin internet')) })).rejects.toThrow(/No fue posible conectar/);
  });
});
