import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FitnessProvider, useFitness } from '../../src/context/FitnessContext.jsx';

function Harness() {
  const { favorites, completed, sessions, toggleFavorite, toggleExercise, finishWorkout } = useFitness();
  return <div>
    <div data-testid="saved">{favorites.join(',')}</div>
    <div data-testid="done">{(completed['plan'] || []).join(',')}</div>
    <div data-testid="sessions">{sessions.length}</div>
    <button onClick={() => toggleFavorite('plan')}>Favorito</button>
    <button onClick={() => toggleExercise('plan','uno')}>Ejercicio uno</button>
    <button onClick={() => toggleExercise('plan','dos')}>Ejercicio dos</button>
    <button onClick={() => finishWorkout('plan',['uno','dos'],120)}>Registrar sesión</button>
  </div>;
}

test('guardar favoritos, alternarlos y sincronizar almacenamiento local', async () => {
  const user = userEvent.setup();
  render(<FitnessProvider><Harness /></FitnessProvider>);
  await user.click(screen.getByRole('button',{name:'Favorito'}));
  expect(screen.getByTestId('saved')).toHaveTextContent('plan');
  expect(JSON.parse(localStorage.getItem('getiomark_fitness_progress_v1')).favorites).toEqual(['plan']);
  await user.click(screen.getByRole('button',{name:'Favorito'}));
  expect(screen.getByTestId('saved')).toBeEmptyDOMElement();
});
test('solo registra sesión después de completar todos los ejercicios', async () => {
  const user = userEvent.setup();
  render(<FitnessProvider><Harness /></FitnessProvider>);
  await user.click(screen.getByRole('button',{name:'Registrar sesión'}));
  expect(screen.getByTestId('sessions')).toHaveTextContent('0');
  await user.click(screen.getByRole('button',{name:'Ejercicio uno'}));
  await user.click(screen.getByRole('button',{name:'Registrar sesión'}));
  expect(screen.getByTestId('sessions')).toHaveTextContent('0');
  await user.click(screen.getByRole('button',{name:'Ejercicio dos'}));
  await user.click(screen.getByRole('button',{name:'Registrar sesión'}));
  expect(screen.getByTestId('sessions')).toHaveTextContent('1');
  expect(screen.getByTestId('done')).toBeEmptyDOMElement();
  expect(JSON.parse(localStorage.getItem('getiomark_fitness_progress_v1')).sessions[0].calories).toBe(120);
});
test('desmarcar ejercicio lo quita del progreso', async () => {
  const user = userEvent.setup();
  render(<FitnessProvider><Harness /></FitnessProvider>);
  await user.click(screen.getByRole('button',{name:'Ejercicio uno'}));
  expect(screen.getByTestId('done')).toHaveTextContent('uno');
  await user.click(screen.getByRole('button',{name:'Ejercicio uno'}));
  expect(screen.getByTestId('done')).toBeEmptyDOMElement();
});
test('recupera progreso almacenado entre montajes y tolera JSON incorrecto', () => {
  localStorage.setItem('getiomark_fitness_progress_v1', JSON.stringify({favorites:['plan'],completed:{plan:['uno']},sessions:[{calories:120}]}));
  const mounted = render(<FitnessProvider><Harness /></FitnessProvider>);
  expect(screen.getByTestId('saved')).toHaveTextContent('plan');
  expect(screen.getByTestId('sessions')).toHaveTextContent('1');
  mounted.unmount();
  localStorage.setItem('getiomark_fitness_progress_v1', '{invalido');
  render(<FitnessProvider><Harness /></FitnessProvider>);
  expect(screen.getByTestId('sessions')).toHaveTextContent('0');
});
test('Hook falla sin contexto, no simula silenciosamente datos', () => {
  const old = jest.spyOn(console,'error').mockImplementation(() => {});
  try { expect(() => render(<Harness />)).toThrow(/requiere FitnessProvider/); }
  finally { old.mockRestore(); }
});
