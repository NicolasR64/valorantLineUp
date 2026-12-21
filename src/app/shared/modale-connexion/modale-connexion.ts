import { fermerDialog, ouvrirDialog } from '../dialog';
import {
  Component,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';

/** Connexion en deux temps : e-mail, puis clic sur le lien reçu ou saisie du code. */
@Component({
  selector: 'app-modale-connexion',
  imports: [FormsModule],
  templateUrl: './modale-connexion.html',
  styleUrl: '../formulaire-fiche/formulaire-fiche.scss',
})
export class ModaleConnexion {
  readonly ouverte = input(false);
  readonly fermer = output<void>();

  private readonly auth = inject(AuthService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected email = '';
  protected code = '';
  protected readonly etape = signal<'email' | 'code'>('email');
  protected readonly envoi = signal(false);
  protected readonly erreur = signal<string | null>(null);

  constructor() {
    effect(() => {
      const d = this.dialog().nativeElement;
      if (this.ouverte() && !d.open) {
        this.etape.set('email');
        this.code = '';
        this.erreur.set(null);
        ouvrirDialog(d);
      } else if (!this.ouverte()) {
        fermerDialog(d);
      }
    });
    // Connexion réussie (par le code, ou par le lien ouvert dans ce navigateur) : on ferme.
    effect(() => {
      if (this.auth.connecte()) this.annuler();
    });
  }

  protected async envoyer(): Promise<void> {
    const email = this.email.trim();
    if (!email || this.envoi()) return;
    await this.executer(async () => {
      await this.auth.envoyerLien(email);
      this.etape.set('code');
    });
  }

  protected async valider(): Promise<void> {
    const code = this.code.replace(/\s/g, '');
    if (!code || this.envoi()) return;
    await this.executer(() => this.auth.verifierCode(this.email.trim(), code));
  }

  protected annuler(): void {
    fermerDialog(this.dialog().nativeElement);
  }

  private async executer(action: () => Promise<void>): Promise<void> {
    this.envoi.set(true);
    this.erreur.set(null);
    try {
      await action();
    } catch (e) {
      this.erreur.set(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      this.envoi.set(false);
    }
  }
}
