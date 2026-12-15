import { rest } from 'msw';
import { server } from './mocks/server.js';
import { getWorkouts, getWorkoutDetail, resetFitnessApiCache, FitnessApiError, WORKOUT_QUERY } from '../../src/services/fitnessApi.js';

describe('REST y GraphQL mock (MSW)', () => {
  test('GET REST obtiene 10 entrenamientos y usa caché para no duplicar solicitudes', async () => {
    let requests = 0;
    server.use(rest.get('/api/entrenamientos', (req, res, ctx) => { requests++; return res(ctx.json({ data: [{id: 'uno'}] })); }));
    const a = await Promise.all([getWorkouts(), getWorkouts()]);
    expect(a[0]).toEqual([{ id: 'uno' }]);
    expect(requests).toBe(1);
    await getWorkouts();
    expect(requests).toBe(1);
    await getWorkouts({ force:true });
    expect(requests).toBe(2);
  });
  test('GET obtiene la lista del catálogo real', async () => {
    const list = await getWorkouts();
    expect(list.length).toBe(10);
    expect(list.find(item => item.id === 'cardio-express')?.categoria).toBe('Cardio');
  });
  test('GET REST informa HTTP 500 con mensaje del servidor', async () => {
    server.use(rest.get('/api/entrenamientos', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error:'Servicio detenido' }))));
    await expect(getWorkouts()).rejects.toThrow(/HTTP 500: Servicio detenido/);
  });
  test('GET valida que data sea una matriz y rechaza JSON inválido', async () => {
    server.use(rest.get('/api/entrenamientos', (_req,res,ctx) => res(ctx.json({ data: {} }))));
    await expect(getWorkouts()).rejects.toThrow(/lista de entrenamientos válida/);
    server.use(rest.get('/api/entrenamientos', (_req,res,ctx) => res(ctx.set('Content-Type', 'application/json'),ctx.body('esto no es JSON'))));
    await expect(getWorkouts()).rejects.toThrow(/JSON inválida/);
  });
  test('cierre de conexión muestra mensaje útil en la interfaz', async () => {
    server.use(rest.get('/api/entrenamientos', (_req, res) => res.networkError('Sin conexión')));
    await expect(getWorkouts()).rejects.toThrow(/No se pudo conectar/);
  });
  test('GET permite simular resultados vacíos', async () => {
    server.use(rest.get('/api/entrenamientos', (_req,res,ctx) => res(ctx.json({ data: [] }))));
    expect(await getWorkouts()).toEqual([]);
  });
  test('consulta GraphQL por ID con variables y devuelve ejercicios y calorías', async () => {
    let called = null;
    server.use(rest.post('/graphql', (req, res, ctx) => {
      called = req.body;
      return res(ctx.json({ data: { entrenamiento: {
        id:'cardio-express', caloriasQuemadas:120, ejercicios:[{id:'a'}],
      } } }));
    }));
    const result = await getWorkoutDetail('cardio-express');
    expect(result.id).toBe('cardio-express');
    expect(result.ejercicios).toHaveLength(1);
    expect(WORKOUT_QUERY).toContain('caloriasQuemadas');
    expect(called.variables).toEqual({ id:'cardio-express' });
    expect(called.query).toContain('DetalleEntrenamiento');
    const again = await getWorkoutDetail('cardio-express');
    expect(again).toBe(result);
  });
  test('GraphQL devuelve planes con ejercicios y estimación calórica', async () => {
    const detail = await getWorkoutDetail('fuerza-total');
    expect(detail.ejercicios.length).toBeGreaterThan(0);
    expect(detail.caloriasQuemadas).toBeGreaterThan(0);
  });
  test('GraphQL rechaza un ID vacío, no existente y errores de ejecución', async () => {
    await expect(getWorkoutDetail('')).rejects.toThrow(/Selecciona un entrenamiento válido/);
    await expect(getWorkoutDetail(null)).rejects.toBeInstanceOf(FitnessApiError);
    await expect(getWorkoutDetail('no-existe')).rejects.toThrow(/No se encontró/);
    server.use(rest.post('/graphql', (_req,res,ctx) => res(ctx.json({ errors:[{message:'Campo no permitido'}] }))));
    await expect(getWorkoutDetail('cardio-express')).rejects.toThrow(/GraphQL: Campo no permitido/);
  });
  test('GraphQL informa errores 500 y detalles incompletos', async () => {
    server.use(rest.post('/graphql', (_req,res,ctx) => res(ctx.status(500),ctx.json({error:'GraphQL caído'}))));
    await expect(getWorkoutDetail('cardio-express')).rejects.toThrow(/GraphQL caído/);
    server.use(rest.post('/graphql', (_req,res,ctx) => res(ctx.json({ data: { entrenamiento:{id:'cardio-express', ejercicios: []} } }))));
    await expect(getWorkoutDetail('cardio-express')).rejects.toThrow(/detalle incompleto/);
  });
  test('limpiar caché habilita nueva solicitud', async () => {
    await getWorkouts();
    resetFitnessApiCache();
    const workouts = await getWorkouts();
    expect(workouts.length).toBe(10);
  });
});
