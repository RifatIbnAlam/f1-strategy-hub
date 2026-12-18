/**
 * Compact race labels for chart axes: a host-country flag plus a short,
 * unique 3-letter code (e.g. "🇺🇸 MIA", "🇺🇸 LVG", "🇪🇸 MAD").
 *
 * Flags alone are ambiguous: several countries host more than one race
 * (three in the US, two in Spain), and Windows renders flag emoji as plain
 * letter pairs. So the code is what makes each label unique, and the flag is
 * decoration. Codes are keyed by circuit, so a Grand Prix that moves venue
 * (e.g. the 2026 Bahrain GP held at Sepang) gets the flag of where it was
 * actually raced.
 */

import { getFlag } from './flags';

// circuitId (Jolpica) → [code, ISO 3166-1 alpha-2 country]
const BY_CIRCUIT = {
  albert_park: ['MEL', 'AU'], shanghai: ['SHA', 'CN'], suzuka: ['SUZ', 'JP'],
  bahrain: ['BHR', 'BH'], jeddah: ['JED', 'SA'], miami: ['MIA', 'US'],
  imola: ['IMO', 'IT'], monaco: ['MCO', 'MC'], catalunya: ['BCN', 'ES'],
  madring: ['MAD', 'ES'], villeneuve: ['MTL', 'CA'], red_bull_ring: ['SPI', 'AT'],
  silverstone: ['SIL', 'GB'], spa: ['SPA', 'BE'], hungaroring: ['HUN', 'HU'],
  zandvoort: ['ZAN', 'NL'], monza: ['MZA', 'IT'], baku: ['BAK', 'AZ'],
  marina_bay: ['SIN', 'SG'], americas: ['COA', 'US'], rodriguez: ['MEX', 'MX'],
  interlagos: ['SAO', 'BR'], vegas: ['LVG', 'US'], losail: ['QAT', 'QA'],
  yas_marina: ['ABU', 'AE'], sepang: ['SEP', 'MY'], portimao: ['POR', 'PT'],
  istanbul: ['IST', 'TR'], ricard: ['LEC', 'FR'], nurburgring: ['NUR', 'DE'],
  hockenheimring: ['HOC', 'DE'], mugello: ['MUG', 'IT'], sochi: ['SOC', 'RU'],
};

// Fallback when only the race name is known (no Circuit.circuitId).
const BY_RACE_NAME = {
  Australian: 'albert_park', Chinese: 'shanghai', Japanese: 'suzuka',
  Bahrain: 'bahrain', 'Saudi Arabian': 'jeddah', Miami: 'miami',
  'Emilia Romagna': 'imola', Monaco: 'monaco', Barcelona: 'catalunya',
  Spanish: 'madring', Canadian: 'villeneuve', Austrian: 'red_bull_ring',
  British: 'silverstone', Belgian: 'spa', Hungarian: 'hungaroring',
  Dutch: 'zandvoort', Italian: 'monza', Azerbaijan: 'baku',
  Singapore: 'marina_bay', 'United States': 'americas', 'Mexico City': 'rodriguez',
  'São Paulo': 'interlagos', Brazilian: 'interlagos', 'Las Vegas': 'vegas', Qatar: 'losail',
  'Abu Dhabi': 'yas_marina',
};

const flagFor = (iso) =>
  iso ? [...iso].map(c => String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65)).join('') : '';

/**
 * @param {object} race Jolpica race object ({ raceName, round, Circuit })
 * @returns {{ flag: string, code: string, label: string, full: string }}
 */
export function raceLabel(race) {
  const full = race?.raceName || '';
  const short = full.replace(/ Grand Prix$/, '').trim();
  const entry = BY_CIRCUIT[race?.Circuit?.circuitId] || BY_CIRCUIT[BY_RACE_NAME[short]];
  const code = entry?.[0]
    || short.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
    || (race?.round ? `R${race.round}` : '');
  const flag = flagFor(entry?.[1]) || getFlag(race?.Circuit?.Location?.country);
  return { flag, code, label: flag ? `${flag} ${code}` : code, full };
}
