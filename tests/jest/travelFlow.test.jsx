import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { rest } from 'msw';
import { server } from './mocks/server.js';
import { TravelProvider, useTravel } from '../../src/context/TravelContext.jsx';
import TravelCatalog from '../../src/pages/TravelCatalog.jsx';
import TravelDetail from '../../src/pages/TravelDetail.jsx';

/** La navegación real usa React Router. El contexto no se simula: solicita datos REST por MSW. */
function renderViajes(initialPath = '/viajes') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <TravelProvider>
        <Routes>
          <Route path="/viajes" element={<TravelCatalog />} />
          <Route path="/viajes/destino/:id" element={<TravelDetail />} />
        </Routes>
      </TravelProvider>
    </MemoryRouter>,
  );
}

describe('Flujos frontend con React Testing Library, Router y MSW', () => {
  test('muestra carga, después resultados obtenidos por REST', async () => {
    renderViajes();
    expect(screen.getByRole('status')).toHaveTextContent(/Consultando información/);
    expect(await screen.findByRole('link', { name: /Explorar Cusco, Perú/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explorar Madrid, España/ })).toBeInTheDocument();
    expect(screen.getByText('8 resultados')).toBeInTheDocument();
  });

  test('búsqueda dinámica y filtro de continentes sin modificar el inventario de destinos', async () => {
    const user = userEvent.setup();
    renderViajes();
    await screen.findByRole('link', { name: /Explorar Cusco, Perú/ });
    const search = screen.getByRole('searchbox');
    await user.type(search, 'Cusco');
    expect(screen.getByText('1 resultados')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Explorar Madrid, España/ })).not.toBeInTheDocument();
    await user.clear(search);
    await user.selectOptions(screen.getByRole('combobox'), 'Europa');
    expect(screen.getByRole('link', { name: /Explorar Madrid, España/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explorar París, Francia/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Explorar Cusco, Perú/ })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox'), 'Todos');
    expect(screen.getByRole('link', { name: /Explorar Cusco, Perú/ })).toBeInTheDocument();
  });

  test('informa si el filtro no devuelve destinos y permite recuperar el listado', async () => {
    const user = userEvent.setup();
    renderViajes();
    await screen.findByRole('link', { name: /Explorar Cusco, Perú/ });
    await user.type(screen.getByRole('searchbox'), 'ninguna-ciudad-de-ejemplo');
    expect(screen.getByText(/No encontramos destinos con esos filtros/)).toBeInTheDocument();
    await user.clear(screen.getByRole('searchbox'));
    expect(screen.getByText('8 resultados')).toBeInTheDocument();
  });

  test('error 500 REST: muestra el problema y se recupera al presionar reintentar', async () => {
    const user = userEvent.setup();
    server.use(rest.get('/api/destinos', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Sin servicio REST' }))));
    renderViajes();
    expect(await screen.findByRole('alert')).toHaveTextContent(/Sin servicio REST/);
    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: /Reintentar consulta/ }));
    expect(await screen.findByRole('link', { name: /Explorar Cusco, Perú/ })).toBeInTheDocument();
  });

  test('navega desde el catálogo al detalle y consulta GraphQL por destino', async () => {
    const user = userEvent.setup();
    let requestedId = null;
    server.use(rest.post('/graphql', (req, res, ctx) => {
      requestedId = req.body.variables.destinoId;
      return res(ctx.json({ data: { vuelos: [{
        id: 'vuelo-demo', destinoId: requestedId, aerolinea: 'Aerolínea de prueba', origen: 'Santiago', destino: 'Cusco',
        fechaSalida: '2027-05-01', fechaRegreso: '2027-05-05', precioCLP: 100000,
        asientosDisponibles: 4, duracion: '3 h',
      }], hoteles: [{
        id: 'hotel-demo', destinoId: requestedId, nombre: 'Hotel de prueba', ubicacion: 'Centro', estrellas: 3,
        precioNocheCLP: 25000, habitacionesDisponibles: 3,
        fechaEntrada: '2027-05-01', fechaSalida: '2027-05-05', servicios: ['Wi-Fi'],
      }] } }));
    }));
    renderViajes();
    await user.click(await screen.findByRole('link', { name: /Explorar Cusco, Perú/ }));
    expect(await screen.findByRole('heading', { name: /Vuelos disponibles/ })).toBeInTheDocument();
    expect(requestedId).toBe('cusco');
    expect(screen.getByText('Aerolínea de prueba')).toBeInTheDocument();
    expect(screen.getByText('Hotel de prueba')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Elegir vuelo/ }));
    await user.click(screen.getByRole('button', { name: /Elegir hotel/ }));
    expect(screen.getAllByText(/Aerolínea de prueba/).length).toBeGreaterThan(0);
    expect(screen.getByText(/200[.\s]?000/)).toBeInTheDocument(); // vuelo 100.000 + 4 noches * 25.000
    await user.click(screen.getByRole('button', { name: /Preparar itinerario/ }));
    expect(screen.getByRole('status')).toHaveTextContent(/no realiza compras/);
  });

  test('el detalle distingue vuelos y hoteles agotados y evita elegirlos', async () => {
    renderViajes('/viajes/destino/cusco');
    await screen.findByRole('heading', { name: /Vuelos disponibles/ });
    expect(screen.getAllByRole('button', { name: 'No disponible' }).length).toBeGreaterThan(0);
    for (const button of screen.getAllByRole('button', { name: 'No disponible' })) {
      expect(button).toBeDisabled();
    }
    expect(screen.getByRole('button', { name: /Preparar itinerario/ })).toBeDisabled();
  });

  test('cambiar una selección desmarca la anterior y permite reconsultar GraphQL', async () => {
    const user = userEvent.setup();
    let requests = 0;
    server.use(rest.post('/graphql', (req, res, ctx) => {
      requests += 1;
      const id = req.body.variables.destinoId;
      // Fixtures completos mantienen varias opciones para comprobar el cambio.
      const travel = require('../../server/data/viajes.json');
      return res(ctx.json({ data: {
        vuelos: travel.vuelos.filter(v => v.destinoId === id),
        hoteles: travel.hoteles.filter(h => h.destinoId === id),
      } }));
    }));
    renderViajes('/viajes/destino/cusco');
    await screen.findByRole('heading', { name: /Vuelos disponibles/ });
    await user.click(screen.getAllByRole('button', { name: 'Elegir vuelo' })[0]);
    expect(screen.getAllByRole('button', { name: /Seleccionado/ })).toHaveLength(1);
    await user.click(screen.getAllByRole('button', { name: 'Elegir vuelo' })[0]);
    expect(screen.getAllByRole('button', { name: /Seleccionado/ })).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: /Volver a consultar disponibilidad/ }));
    await waitFor(() => expect(requests).toBe(2));
    await screen.findByRole('heading', { name: /Vuelos disponibles/ });
    expect(screen.queryByRole('button', { name: /Seleccionado/ })).not.toBeInTheDocument();
  });

  test('error GraphQL: muestra alerta y permite reintentar sin abandonar el destino', async () => {
    const user = userEvent.setup();
    server.use(rest.post('/graphql', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Servicio GraphQL no disponible' }))));
    renderViajes('/viajes/destino/cusco');
    expect(await screen.findByRole('alert')).toHaveTextContent(/Servicio GraphQL no disponible/);
    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: /Reintentar consulta/ }));
    expect(await screen.findByRole('heading', { name: /Vuelos disponibles/ })).toBeInTheDocument();
  });

  test('destino no existente: muestra aviso con enlace para volver', async () => {
    renderViajes('/viajes/destino/ninguno');
    expect(await screen.findByText(/No existe el destino solicitado/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver todos los destinos/ })).toHaveAttribute('href', '/viajes');
  });

  test('contexto de viajes informa si no existe Provider', () => {
    function InvalidConsumer() { useTravel(); return <div>no</div>; }
    const old = jest.spyOn(console, 'error').mockImplementation(() => {});
    try { expect(() => render(<InvalidConsumer />)).toThrow(/requiere TravelProvider/); }
    finally { old.mockRestore(); }
  });
});
