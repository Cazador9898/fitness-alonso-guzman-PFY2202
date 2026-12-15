import { rest } from 'msw';
import { server } from './mocks/server.js';
import { getBookCategories, getBooks, resetBookApiCache } from '../../src/services/bookApi.js';

describe('MSW también cubre integraciones de la librería heredada', () => {
  afterEach(() => resetBookApiCache());

  test('intercepta GET /api/categorias y GET /api/libros', async () => {
    const categories = await getBookCategories();
    const books = await getBooks();
    expect(categories.length).toBeGreaterThan(0);
    expect(books.length).toBeGreaterThan(0);
    expect(books[0]).toHaveProperty('titulo');
  });

  test('GET /api/libros controla fallas HTTP', async () => {
    server.use(rest.get('/api/libros', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Biblioteca temporalmente fuera de servicio' }))));
    await expect(getBooks({ force: true })).rejects.toThrow(/Biblioteca temporalmente fuera de servicio/);
  });
});
