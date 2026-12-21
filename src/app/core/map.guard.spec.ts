import { PartialMatchRouteSnapshot, Route, UrlSegment } from '@angular/router';
import { mapValide } from './map.guard';

const verifier = (...chemins: string[]) =>
  mapValide(
    {} as Route,
    chemins.map((c) => new UrlSegment(c, {})),
    {} as PartialMatchRouteSnapshot,
  );

describe('mapValide', () => {
  it('accepts a known map', () => {
    expect(verifier('map', 'corrode')).toBe(true);
    expect(verifier('map', 'haven')).toBe(true);
  });

  it('rejects an unknown map', () => {
    expect(verifier('map', 'inconnue')).toBe(false);
  });
});
