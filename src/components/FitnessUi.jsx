import { AlertCircle, LoaderCircle, RotateCcw } from 'lucide-react';

export function FitnessNotice({ status, error, onRetry }) {
  if (status === 'loading') return <div className="ft-notice" role="status"><LoaderCircle className="ft-spinner" size={21} /> Consultando entrenamientos de prueba...</div>;
  if (status === 'error') return <div className="ft-notice ft-notice-error" role="alert">
    <AlertCircle size={22} /><div><strong>No pudimos cargar los entrenamientos.</strong><p>{error}</p>
      <button type="button" onClick={onRetry}><RotateCcw size={15} /> Reintentar consulta</button>
    </div>
  </div>;
  return null;
}

export function FitnessPill({ children, className = '' }) {
  return <span className={`ft-pill ${className}`}>{children}</span>;
}
