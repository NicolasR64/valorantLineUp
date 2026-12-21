import { CanMatchFn } from '@angular/router';
import { estMap } from './referentiel';

/** Refuse /map/<inconnue> : l'URL retombe alors sur l'accueil. */
export const mapValide: CanMatchFn = (_route, segments) => estMap(segments[1]?.path);
