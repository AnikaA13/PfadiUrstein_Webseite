import { BandComponent } from '../../../shared/ui/band/band.component';
import { Component, OnInit, computed, inject, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { WordpressApiService, publicApi } from '../../../shared/data/wordpress-api.service';
import { StufenService } from '../../../ueber-uns/data/stufen.service';

@Component({
  selector: 'app-kontakt-list',
  imports:[BandComponent, HeaderComponent, FormsModule, RouterLink], changeDetection: ChangeDetectionStrategy.Eager,
 templateUrl:'./kontakt-list.component.html'})
export class KontaktListComponent implements OnInit {
  private readonly wp = inject(WordpressApiService);
  private readonly stufenService = inject(StufenService);
  /** Query parameters, e.g. /kontakt?thema=schnuppern&stufe=woelfe */
  readonly thema = input<string>();
  readonly stufe = input<string>();
  readonly schnuppern = computed(() => this.thema() === 'schnuppern');

  ngOnInit() {
    if (!this.schnuppern()) return;
    const stufe = this.stufenService.getById(this.stufe() ?? '');
    this.form.message = `Hallo zusammen\n\nMein Kind möchte gerne ${stufe ? 'bei der ' + stufe.name + ' ' : ''}schnuppern.\n`
      + 'Vorname des Kindes: \nAlter: \n\nVielen Dank und freundliche Grüsse';
  }
  readonly leaders = computed(() => this.wp.leiterteam().filter(p => p.funktion === 'Abteilungsleitung'));
  readonly council = computed(() => this.wp.council().filter(p => p.funktion === 'Präsidium'));
  form = {name:'', email:'', message:''};
  pending = signal(false); sent = signal(false); error = signal('');
  submit() {
    if (this.pending() || !this.form.name.trim() || !this.form.message.trim()) return;
    this.pending.set(true); this.error.set('');
    this.wp.http.post(publicApi + '/contact', this.form).subscribe({
      next: () => { this.sent.set(true); this.pending.set(false); this.form = {name:'',email:'',message:''}; },
      error: e => { this.error.set(e.error?.message || 'Senden fehlgeschlagen. Bitte erneut versuchen.'); this.pending.set(false); },
    });
  }
}
