import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { rest } from 'msw';
import { server } from './mocks/server.js';
import { TravelProvider, useTravel } from '../../src/context/TravelContext.jsx';
import TravelCatalog from '../../src/pages/TravelCatalog.jsx';
import TravelDetail from '../../src/pages/TravelDetail.jsx';
import { TravelNotice } from '../../src/components/TravelUi.jsx';

function RefreshButton() {
  const { loadDestinations } = useTravel();
  return <button onClick={() => loadDestinations(true)}>Forzar actualización</button>;
}

function renderTravel(path = '/viajes', withRefresh = false) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <TravelProvider>
        {withRefresh && <RefreshButton />}
        <Routes>
          <Route path="/viajes" element={<TravelCatalog />} />
          <Route path="/viajes/destino/:id" element={<TravelDetail />} />
        </Routes>
      </TravelProvider>
    </MemoryRouter>,
  );
}

describe('Semana 7: estados límite, errores y recuperación de la interfaz', () => {
  test('una respuesta REST vacía muestra mensaje informativo', async () => {
    server.use(rest.get('/api/destinos', (_req, res, ctx) => res(ctx.json({ data: [] }))));
    renderTravel();
    expect(await screen.findByText(/No encontramos destinos con esos filtros/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Explorar Cusco, Perú/ })).not.toBeInTheDocument();
  });

  test('una respuesta GraphQL sin ofertas presenta los estados vacíos', async () => {
    server.use(rest.post('/graphql', (_req, res, ctx) => res(ctx.json({ data: { vuelos: [], hoteles: [] } }))));
    renderTravel('/viajes/destino/cusco');
    expect(await screen.findByText(/no hay vuelos registrados/)).toBeInTheDocument();
    expect(screen.getByText(/no hay hoteles registrados/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Preparar itinerario/ })).toBeDisabled();
  });

  test('un vuelo seleccionado se puede desmarcar sin preparar una reserva', async () => {
    const user = userEvent.setup();
    renderTravel('/viajes/destino/cusco');
    await screen.findByRole('heading', { name: /Vuelos disponibles/ });
    const flightButton = screen.getAllByRole('button', { name: 'Elegir vuelo' })[0];
    await user.click(flightButton);
    expect(screen.getByRole('button', { name: /Seleccionado/ })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: /Seleccionado/ }));
    expect(screen.getAllByRole('button', { name: 'Elegir vuelo' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Preparar itinerario/ })).toBeDisabled();
  });

  test('un error de actualización REST conserva la lista y se puede reintentar', async () => {
    const user = userEvent.setup();
    renderTravel('/viajes', true);
    await screen.findByRole('link', { name: /Explorar Cusco, Perú/ });
    server.use(rest.get('/api/destinos', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Falla temporal REST' }))));
    await user.click(screen.getByRole('button', { name: 'Forzar actualización' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Falla temporal REST');
    expect(screen.getByRole('link', { name: /Explorar Cusco, Perú/ })).toBeInTheDocument();
    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: /Reintentar consulta/ }));
    expect(await screen.findByText('8 resultados')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  test('TravelNotice trata idle como carga y no inventa errores', () => {
    render(<TravelNotice status="idle" />);
    expect(screen.getByRole('status')).toHaveTextContent(/Consultando información/);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
