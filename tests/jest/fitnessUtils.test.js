import { filterWorkouts, getCompletedCount, progressPercent, formatMinutes, FITNESS_CATEGORIES } from '../../src/utils/fitness.js';
const items = [
  { titulo: 'Cardio Express', categoria: 'Cardio', nivel: 'Principiante', resumen: 'Activación rápida', equipamiento: 'Casa' },
  { titulo: 'Fuerza Total', categoria: 'Fuerza', nivel: 'Avanzado', resumen: 'Mancuernas', equipamiento: 'Gimnasio' },
];

describe('Filtros y seguimiento de fitness', () => {
  test('categorías disponibles y selección por defecto', () => {
    expect(FITNESS_CATEGORIES).toContain('Cardio');
    expect(filterWorkouts(items)).toHaveLength(2);
    expect(filterWorkouts(items, { category: 'Fuerza' })).toEqual([items[1]]);
    expect(items).toHaveLength(2); // no muta la fuente
  });
  test('buscar ignora mayúsculas/espacios y permite combinar categoría y nivel', () => {
    expect(filterWorkouts(items, { search: '  MANCUERNAS  ' })).toEqual([items[1]]);
    expect(filterWorkouts(items, { category: 'Cardio', level: 'Avanzado' })).toEqual([]);
    expect(filterWorkouts(items, { search: 'casa', category: 'Cardio', level: 'Principiante' })).toEqual([items[0]]);
    expect(filterWorkouts(items, { search: '  ' })).toHaveLength(2);
  });
  test('normaliza progresos y contabiliza únicamente ejercicios existentes', () => {
    expect(progressPercent(2, 4)).toBe(50);
    expect(progressPercent(9, 4)).toBe(100);
    expect(progressPercent(-2, 4)).toBe(0);
    expect(progressPercent(0, 0)).toBe(0);
    expect(progressPercent(3, NaN)).toBe(0);
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(-1)).toBe('0 min');
    expect(getCompletedCount([{ id:'a' },{ id:'b' }], ['a','falso'])).toBe(1);
    expect(getCompletedCount()).toBe(0);
  });
});
