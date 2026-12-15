import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { rest } from 'msw';
import { server } from './mocks/server.js';
import { FitnessProvider } from '../../src/context/FitnessContext.jsx';
import FitnessCatalog from '../../src/pages/FitnessCatalog.jsx';
import FitnessDetail from '../../src/pages/FitnessDetail.jsx';

function renderFitness(path = '/fitness') {
  return render(<MemoryRouter initialEntries={[path]}><FitnessProvider><Routes>
    <Route path="/fitness" element={<FitnessCatalog />} />
    <Route path="/fitness/entrenamiento/:id" element={<FitnessDetail />} />
  </Routes></FitnessProvider></MemoryRouter>);
}

async function openCard() {
  const user = userEvent.setup();
  await user.click(await screen.findByRole('link', { name: 'Ver detalle de Cardio Express' }));
  return user;
}

describe('Flujos fitness integrados con RTL, Jest y MSW', () => {
  test('la pantalla carga entrenamientos desde REST y presenta sus datos', async () => {
    renderFitness();
    expect(screen.getByRole('status')).toHaveTextContent(/Consultando entrenamientos/);
    expect(await screen.findByRole('link', {name:'Ver detalle de Cardio Express'})).toBeInTheDocument();
    expect(screen.getByRole('link', {name:'Ver detalle de Fuerza Total'})).toBeInTheDocument();
    expect(screen.getByText('10 resultados')).toBeInTheDocument();
    expect(screen.getByText('Rutinas disponibles')).toBeInTheDocument();
  });
  test('filtra por nombre, categoría y nivel y permite limpiar', async () => {
    const user = userEvent.setup();
    renderFitness();
    await screen.findByRole('link', {name:'Ver detalle de Cardio Express'});
    await user.type(screen.getByRole('searchbox'),'fuerza total');
    expect(screen.getByText('1 resultados')).toBeInTheDocument();
    expect(screen.queryByRole('link', {name:'Ver detalle de Cardio Express'})).not.toBeInTheDocument();
    await user.clear(screen.getByRole('searchbox'));
    await user.selectOptions(screen.getByRole('combobox', {name:'Filtrar categoría'}), 'Movilidad');
    expect(screen.getByRole('link', {name:'Ver detalle de Movilidad Matinal'})).toBeInTheDocument();
    expect(screen.queryByRole('link', {name:'Ver detalle de Fuerza Total'})).not.toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', {name:'Filtrar nivel'}), 'Avanzado');
    expect(screen.getByText(/No hay rutinas con esos filtros/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name:/Limpiar filtros/}));
    expect(screen.getByText('10 resultados')).toBeInTheDocument();
  });
  test('guarda plan, filtra solo favoritos y recupera el listado completo', async () => {
    const user = userEvent.setup();
    renderFitness();
    await screen.findByRole('link', {name:'Ver detalle de Cardio Express'});
    await user.click(screen.getByRole('button',{name:'Guardar en mis planes: Cardio Express'}));
    expect(screen.getByRole('button',{name:'Quitar de mis planes: Cardio Express'})).toHaveAttribute('aria-pressed','true');
    await user.click(screen.getByRole('button',{name:/Mis planes/}));
    expect(screen.getByText('1 resultados')).toBeInTheDocument();
    expect(screen.queryByRole('link',{name:'Ver detalle de Fuerza Total'})).not.toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:/Mis planes/}));
    expect(screen.getByText('10 resultados')).toBeInTheDocument();
  });
  test('error REST muestra alerta con reintento y recuperación', async () => {
    const user = userEvent.setup();
    server.use(rest.get('/api/entrenamientos', (_req,res,ctx) => res(ctx.status(500),ctx.json({error:'Catálogo REST caído'}))));
    renderFitness();
    expect(await screen.findByRole('alert')).toHaveTextContent('Catálogo REST caído');
    server.resetHandlers();
    await user.click(screen.getByRole('button',{name:'Reintentar consulta'}));
    expect(await screen.findByRole('link',{name:'Ver detalle de Cardio Express'})).toBeInTheDocument();
  });
  test('lista vacía presenta mensaje y botón de limpiar filtros', async () => {
    server.use(rest.get('/api/entrenamientos', (_req,res,ctx) => res(ctx.json({ data: [] }))));
    renderFitness();
    expect(await screen.findByText(/No hay rutinas con esos filtros/)).toBeInTheDocument();
  });
  test('navega a detalle GraphQL, marca ejercicios y registra sesión', async () => {
    renderFitness();
    const user = await openCard();
    expect(await screen.findByRole('heading',{name:'Ejercicios del entrenamiento'})).toBeInTheDocument();
    expect(screen.getByText('220 kcal estimadas')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow','0');
    const register = screen.getByRole('button',{name:'Registrar sesión'});
    expect(register).toBeDisabled();
    const checks = screen.getAllByRole('checkbox');
    expect(checks.length).toBeGreaterThan(2);
    for (const check of checks) await user.click(check);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow','100');
    expect(register).toBeEnabled();
    await user.click(register);
    expect(screen.getByRole('status')).toHaveTextContent('¡Sesión registrada!');
    expect(screen.getByText(/Sesiones registradas: 1/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow','0');
    expect(register).toBeDisabled();
  });
  test('detalle permite guardar plan y quitarlo', async () => {
    const user = userEvent.setup();
    renderFitness('/fitness/entrenamiento/fuerza-total');
    await screen.findByRole('heading', {name:'Ejercicios del entrenamiento'});
    await user.click(screen.getByRole('button',{name:'Guardar en mis planes'}));
    expect(screen.getByRole('button',{name:'Quitar de mis planes'})).toHaveAttribute('aria-pressed','true');
    await user.click(screen.getByRole('button',{name:'Quitar de mis planes'}));
    expect(screen.getByRole('button',{name:'Guardar en mis planes'})).toHaveAttribute('aria-pressed','false');
  });
  test('el detalle comunica errores GraphQL y reintenta sin salir de la página', async () => {
    const user = userEvent.setup();
    server.use(rest.post('/graphql', (_req,res,ctx) => res(ctx.status(500),ctx.json({error:'GraphQL temporalmente inaccesible'}))));
    renderFitness('/fitness/entrenamiento/cardio-express');
    expect(await screen.findByRole('alert')).toHaveTextContent('GraphQL temporalmente inaccesible');
    server.resetHandlers();
    await user.click(screen.getByRole('button',{name:'Reintentar consulta'}));
    expect(await screen.findByRole('heading',{name:'Ejercicios del entrenamiento'})).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:/Actualizar detalle GraphQL/}));
    await waitFor(() => expect(screen.getByRole('heading',{name:'Ejercicios del entrenamiento'})).toBeInTheDocument());
  });
  test('avisa cuando entrenamiento no existe (GraphQL null)', async () => {
    renderFitness('/fitness/entrenamiento/desconocido');
    expect(await screen.findByRole('alert')).toHaveTextContent(/No se encontró el entrenamiento/);
    expect(screen.getByRole('link',{name:/Volver a los entrenamientos/})).toHaveAttribute('href','/fitness');
  });
  test('registra progreso y muestra estadísticas al volver al catálogo', async () => {
    const user = userEvent.setup();
    renderFitness('/fitness/entrenamiento/cardio-express');
    await screen.findByRole('heading',{name:'Ejercicios del entrenamiento'});
    for (const check of screen.getAllByRole('checkbox')) await user.click(check);
    await user.click(screen.getByRole('button',{name:'Registrar sesión'}));
    await user.click(screen.getByRole('link',{name:/Volver a los entrenamientos/}));
    await screen.findByRole('link',{name:'Ver detalle de Cardio Express'});
    expect(screen.getByText('kcal estimadas acumuladas')).toBeInTheDocument();
    expect(screen.getByText('220')).toBeInTheDocument();
  });
});
