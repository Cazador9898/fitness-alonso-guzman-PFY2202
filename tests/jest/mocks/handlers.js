/** Todos los endpoints de frontend, simulados por MSW.
 * MSW intercepta solicitudes HTTP reales generadas por fetch, sin llamar al backend.
 */
import { rest } from 'msw';
import viajes from '../../../server/data/viajes.json';
import catalogo from '../../../server/data/catalogo.json';
import fitness from '../../../server/data/fitness.json';

export const handlers = [
  rest.get('/api/entrenamientos', (req, res, ctx) => {
    const q = (req.url.searchParams.get('q') || '').trim().toLocaleLowerCase('es');
    const data = q ? fitness.entrenamientos.filter(item => item.titulo.toLocaleLowerCase('es').includes(q)) : fitness.entrenamientos;
    return res(ctx.json({ data, total: data.length }));
  }),
  rest.get('/api/entrenamientos/:id', (req, res, ctx) => {
    const item = fitness.entrenamientos.find(x => x.id === req.params.id);
    return item ? res(ctx.json({ data: item })) : res(ctx.status(404), ctx.json({ error: 'Entrenamiento no encontrado' }));
  }),
  rest.get('/api/destinos', (req, res, ctx) => {
    const q = (req.url.searchParams.get('q') || '').trim().toLocaleLowerCase('es');
    const data = q ? viajes.destinos.filter(destino => `${destino.ciudad} ${destino.pais}`.toLocaleLowerCase('es').includes(q)) : viajes.destinos;
    return res(ctx.status(200), ctx.json({ data, total: data.length }));
  }),
  rest.get('/api/destinos/:id', (req, res, ctx) => {
    const item = viajes.destinos.find(destino => destino.id === req.params.id);
    return item ? res(ctx.json({ data: item })) : res(ctx.status(404), ctx.json({ error: 'Destino no encontrado' }));
  }),
  rest.post('/graphql', (req, res, ctx) => {
    if (/\bentrenamiento\b/.test(req.body?.query || '')) {
      const workout = fitness.detalles.find(item => item.id === req.body?.variables?.id);
      return res(ctx.json({ data: { entrenamiento: workout || null } }));
    }
    const destinationId = req.body?.variables?.destinoId;
    if (!destinationId) return res(ctx.status(400), ctx.json({ errors: [{ message: 'Falta destinoId' }] }));
    return res(ctx.status(200), ctx.json({ data: {
      vuelos: viajes.vuelos.filter(vuelo => vuelo.destinoId === destinationId),
      hoteles: viajes.hoteles.filter(hotel => hotel.destinoId === destinationId),
    } }));
  }),
  // Endpoints del proyecto de librería anterior, también incluidos para evitar peticiones reales.
  rest.get('/api/categorias', (_req, res, ctx) => res(ctx.json({ data: catalogo.categorias }))),
  rest.get('/api/libros', (_req, res, ctx) => res(ctx.json({ data: catalogo.libros }))),
  rest.get('/api/libros/:id', (req, res, ctx) => {
    const book = catalogo.libros.find(item => item.id === req.params.id);
    return book ? res(ctx.json({ data: book })) : res(ctx.status(404), ctx.json({ error: 'Libro no encontrado' }));
  }),
];
