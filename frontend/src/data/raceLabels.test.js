import { raceLabel } from './raceLabels';

const race = (raceName, circuitId, country) => ({ raceName, round: '1', Circuit: { circuitId, Location: { country } } });

test('gives each US and Spanish race a unique code with the host flag', () => {
  const labels = [
    race('Miami Grand Prix', 'miami', 'USA'),
    race('United States Grand Prix', 'americas', 'USA'),
    race('Las Vegas Grand Prix', 'vegas', 'USA'),
    race('Barcelona Grand Prix', 'catalunya', 'Spain'),
    race('Spanish Grand Prix', 'madring', 'Spain'),
  ].map(r => raceLabel(r).label);
  expect(labels).toEqual(['🇺🇸 MIA', '🇺🇸 COA', '🇺🇸 LVG', '🇪🇸 BCN', '🇪🇸 MAD']);
});

test('uses the venue, not the event name, for a relocated race', () => {
  expect(raceLabel(race('Bahrain Grand Prix in Malaysia', 'sepang', 'Malaysia')).label).toBe('🇲🇾 SEP');
});

test('falls back to race name, then a derived code', () => {
  expect(raceLabel({ raceName: 'Singapore Grand Prix' }).label).toBe('🇸🇬 SIN');
  expect(raceLabel(race('Korean Grand Prix', 'yeongam', 'Korea')).label).toBe('KOR');
  expect(raceLabel({ round: '7' }).label).toBe('R7');
});
