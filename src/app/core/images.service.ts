import { Injectable, inject } from '@angular/core';
import { versErreur } from './erreurs';
import { SUPABASE, SUPABASE_URL } from './supabase';

/** Bucket Supabase Storage des images de fiches (voir supabase/schema.sql). */
export const BUCKET_IMAGES = 'lineups';
/** Nombre d'images par fiche (même limite que la colonne fiches.images). */
export const MAX_IMAGES = 10;
/** Plus grand côté d'une image après compression, en pixels. */
const COTE_MAX = 1600;
/** Taille maximale acceptée par le bucket (1 Mo), avec une marge. */
const POIDS_MAX = 950 * 1024;

/** URL publique d'une image à partir de son chemin dans le bucket. */
export const urlImage = (chemin: string): string =>
  `${SUPABASE_URL}/storage/v1/object/public/${BUCKET_IMAGES}/${chemin
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;

/**
 * Identifiant aléatoire. crypto.randomUUID n'existe qu'en contexte sécurisé (https, localhost) :
 * sur une tablette qui ouvre http://<IP du PC>:4200, on le fabrique avec getRandomValues.
 */
export function identifiantAleatoire(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const octets = crypto.getRandomValues(new Uint8Array(16));
  octets[6] = (octets[6] & 0x0f) | 0x40;
  octets[8] = (octets[8] & 0x3f) | 0x80;
  const hex = [...octets].map((o) => o.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const enBlob = (canvas: HTMLCanvasElement, type: string, qualite: number) =>
  new Promise<Blob | null>((ok) => canvas.toBlob(ok, type, qualite));

/** Envoi et suppression des images de fiches dans Supabase Storage. */
@Injectable({ providedIn: 'root' })
export class ImagesService {
  private readonly supabase = inject(SUPABASE);

  /**
   * Réduit l'image à 1600 px de côté au plus et l'encode en WebP
   * (en JPEG si le navigateur ne sait pas encoder le WebP, comme Safari).
   */
  async compresser(fichier: File): Promise<Blob> {
    let bitmap: ImageBitmap;
    try {
      bitmap = await createImageBitmap(fichier, { imageOrientation: 'from-image' });
    } catch {
      throw new Error(`« ${fichier.name} » n'est pas une image lisible.`);
    }
    const echelle = Math.min(1, COTE_MAX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * echelle);
    canvas.height = Math.round(bitmap.height * echelle);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const webp = await enBlob(canvas, 'image/webp', 0.8);
    const type = webp?.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    for (const qualite of [0.8, 0.65, 0.5]) {
      const blob =
        type === 'image/webp' && qualite === 0.8 ? webp : await enBlob(canvas, type, qualite);
      if (blob && blob.size <= POIDS_MAX) return blob;
    }
    throw new Error(`« ${fichier.name} » reste trop lourde après compression.`);
  }

  /** Envoie une image compressée dans le dossier de l'utilisateur ; renvoie son chemin. */
  async envoyer(image: Blob): Promise<string> {
    const { data } = await this.supabase.auth.getSession();
    const uid = data.session?.user.id;
    if (!uid) throw new Error('Connecte-toi pour ajouter des images.');
    const extension = image.type === 'image/webp' ? 'webp' : 'jpg';
    const chemin = `${uid}/${identifiantAleatoire()}.${extension}`;
    const { error } = await this.supabase.storage.from(BUCKET_IMAGES).upload(chemin, image, {
      contentType: image.type,
      cacheControl: '31536000',
      upsert: false,
    });
    if (error) throw versErreur(error);
    return chemin;
  }

  /** Supprime des images du bucket (rien à faire pour une liste vide). */
  async supprimer(chemins: readonly string[]): Promise<void> {
    if (!chemins.length) return;
    const { error } = await this.supabase.storage.from(BUCKET_IMAGES).remove([...chemins]);
    if (error) throw versErreur(error);
  }
}
