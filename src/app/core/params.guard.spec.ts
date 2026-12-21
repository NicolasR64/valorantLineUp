import { PartialMatchRouteSnapshot, Route, UrlSegment } from '@angular/router';
import { paramsValides } from './params.guard';

const verifier = (...chemins: string[]) =>
  paramsValides(
    {} as Route,
    chemins.map((c) => new UrlSegment(c, {})),
    {} as PartialMatchRouteSnapshot,
  );

describe('paramsValides', () => {
  it('accepts known values', () => {
    expect(verifier('sova')).toBe(true);
    expect(verifier('cypher', 'corrode', 'defense')).toBe(true);
  });

  it('rejects unknown agent, map or side', () => {
    expect(verifier('inconnu', 'corrode', 'attaque')).toBe(false);
    expect(verifier('sova', 'ascent', 'attaque')).toBe(false);
    expect(verifier('sova', 'corrode', 'milieu')).toBe(false);
  });
});
