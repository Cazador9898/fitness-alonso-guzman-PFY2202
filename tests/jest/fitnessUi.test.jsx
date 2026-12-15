import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FitnessNotice, FitnessPill } from '../../src/components/FitnessUi.jsx';

test('indicador de carga y texto accesible', () => {
  render(<FitnessNotice status="loading" />);
  expect(screen.getByRole('status')).toHaveTextContent('Consultando entrenamientos');
});
test('alerta de error comunica el fallo y permite reintentar', async () => {
  const onRetry = jest.fn();
  render(<FitnessNotice status="error" error="Error REST 500" onRetry={onRetry}/>);
  expect(screen.getByRole('alert')).toHaveTextContent('Error REST 500');
  await userEvent.setup().click(screen.getByRole('button',{name:/Reintentar consulta/}));
  expect(onRetry).toHaveBeenCalledTimes(1);
});
test('oculta la alerta después de la carga y renderiza etiquetas', () => {
  const { container } = render(<><FitnessNotice status="success" /><FitnessPill>4 resultados</FitnessPill></>);
  expect(screen.getByText('4 resultados')).toBeInTheDocument();
  expect(container.querySelector('[role="alert"]')).toBeNull();
});
