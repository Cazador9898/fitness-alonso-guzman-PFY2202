import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TravelNotice, TravelSectionTitle } from '../../src/components/TravelUi.jsx';

describe('Componentes reutilizables de viajes (React Testing Library)', () => {
  test('carga accesible con role status e información legible', () => {
    render(<TravelNotice status="loading" />);
    expect(screen.getByRole('status')).toHaveTextContent(/Consultando información/);
  });

  test('no muestra avisos cuando terminó correctamente', () => {
    const { container } = render(<TravelNotice status="success" />);
    expect(container).toBeEmptyDOMElement();
  });

  test('error accesible y botón de reintento invoca callback', async () => {
    const retry = jest.fn();
    render(<TravelNotice status="error" error="Respuesta 500" onRetry={retry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Respuesta 500');
    await userEvent.click(screen.getByRole('button', { name: /Reintentar consulta/ }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  test('muestra título, descripción, cifra de resultados y condición opcional', () => {
    const { rerender } = render(<TravelSectionTitle eyebrow="CATEGORÍAS" title="Destinos" description="Elige una ciudad" right="8 resultados" />);
    expect(screen.getByRole('heading', { name: 'Destinos' })).toBeInTheDocument();
    expect(screen.getByText('8 resultados')).toBeInTheDocument();
    rerender(<TravelSectionTitle eyebrow="CATEGORÍAS" title="Lugares" />);
    expect(screen.queryByText('Elige una ciudad')).not.toBeInTheDocument();
  });
});
