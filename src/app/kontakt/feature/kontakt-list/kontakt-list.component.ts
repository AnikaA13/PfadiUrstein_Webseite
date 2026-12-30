import { PageCardComponent } from '../../../shared/ui/page-card/page-card.component';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { WordpressApiService, publicApi } from '../../../shared/data/wordpress-api.service';

@Component({
  selector: 'app-kontakt-list',
  imports:[PageCardComponent, HeaderComponent, FormsModule, RouterLink], templateUrl:'./kontakt-list.component.html'})
export class KontaktListComponent {
  private readonly wp = inject(WordpressApiService);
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
