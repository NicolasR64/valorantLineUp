import { CanMatchFn } from '@angular/router';
import { estAgent, estMap, estSide } from './referentiel';

/** Refuse une URL dont l'agent, la map ou le side est inconnu (elle retombe alors sur l'accueil). */
export const paramsValides: CanMatchFn = (_route, segments) => {
  const [agent, map, side] = segments.map((s) => s.path);
  return (
    estAgent(agent) && (map === undefined || estMap(map)) && (side === undefined || estSide(side))
  );
};
