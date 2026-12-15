import {
  availableFlights, availableHotels, calculateQuote, formatTravelPrice, searchDestinations,
} from '../../src/utils/travel.js';
import viajes from '../../server/data/viajes.json';

describe('Funciones puras: módulo de viajes', () => {
  test('devuelve los ocho destinos sin filtros y conserva el arreglo original', () => {
    const before = JSON.stringify(viajes.destinos);
    const output = searchDestinations(viajes.destinos);
    expect(output).toHaveLength(viajes.destinos.length);
    expect(JSON.stringify(viajes.destinos)).toBe(before);
  });

  test('busca ciudad, país y actividades sin distinguir mayúsculas ni espacios', () => {
    expect(searchDestinations(viajes.destinos, { query: '  cusCO  ' }).map(d => d.id)).toEqual(['cusco']);
    expect(searchDestinations(viajes.destinos, { query: 'ESPAÑA' }).map(d => d.id)).toEqual(['madrid']);
    expect(searchDestinations(viajes.destinos, { query: 'texto que no existe' })).toEqual([]);
  });

  test('filtra por continente y combina continente con búsqueda', () => {
    const europe = searchDestinations(viajes.destinos, { continent: 'Europa' });
    expect(europe.map(d => d.id)).toEqual(expect.arrayContaining(['madrid', 'paris']));
    expect(searchDestinations(viajes.destinos, { continent: 'Europa', query: 'parís' })).toHaveLength(1);
    expect(searchDestinations(viajes.destinos, { continent: 'Asia', query: 'madrid' })).toHaveLength(0);
  });

  test('excluye vuelos y hoteles sin disponibilidad sin alterar la fuente', () => {
    const flightsBefore = viajes.vuelos.length;
    const hotelsBefore = viajes.hoteles.length;
    expect(availableFlights(viajes.vuelos).every(v => v.asientosDisponibles > 0)).toBe(true);
    expect(availableHotels(viajes.hoteles).every(h => h.habitacionesDisponibles > 0)).toBe(true);
    expect(viajes.vuelos).toHaveLength(flightsBefore);
    expect(viajes.hoteles).toHaveLength(hotelsBefore);
    expect(availableFlights([{ asientosDisponibles: 0 }])).toHaveLength(0);
    expect(availableHotels([{ habitacionesDisponibles: 0 }])).toHaveLength(0);
  });

  test('calcula cotización con mínimo una noche y acepta opciones no seleccionadas', () => {
    const flight = { precioCLP: 150000 }, hotel = { precioNocheCLP: 30000 };
    expect(calculateQuote(flight, hotel, 4)).toBe(270000);
    expect(calculateQuote(flight, hotel, 0)).toBe(180000);
    expect(calculateQuote(null, null, 3)).toBe(0);
    expect(calculateQuote(flight, null, 2)).toBe(150000);
    expect(formatTravelPrice(120000)).toMatch(/120[.\s]?000/);
  });
});
