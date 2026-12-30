import { Component, inject, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WordpressApiService } from '../../shared/data/wordpress-api.service';
import { PageCardComponent } from '../../shared/ui/page-card/page-card.component';
import { SwissDatePipe } from '../../shared/ui/swiss-date.pipe';

@Component({
  selector: 'app-signup', imports: [FormsModule, PageCardComponent, SwissDatePipe],
  templateUrl: './signup.component.html',
})
export class SignupComponent {
  readonly eventId = input.required<number>();
  readonly eventTitle = input.required<string>();
  readonly start = input.required<string>();
  readonly choices = input<{id:number; title:string; groupName:string}[]>([]);
  readonly groupId = input<number | null>(null);
  readonly groupChange = output<number>();
  readonly pending = signal(false);
  readonly state = linkedSignal({source: () => [this.eventId(), this.groupId()] as const,
    computation: (): 'ready' | 'yes' | 'no' => 'ready'});
  readonly error = linkedSignal({source: () => this.eventId(), computation: () => ''});
  name = ''; nickname = ''; comment = ''; attends = true;
  private readonly wp = inject(WordpressApiService);

  private commentForLeader() {
    const group = this.choices().find(o => o.id === this.groupId());
    return [this.nickname.trim() && 'Pfadiname: '+this.nickname.trim(), group && 'Gruppe: '+group.groupName, this.comment.trim()].filter(Boolean).join('\n');
  }
  submit() {
    if (this.pending() || !this.name.trim()) return;
    const event = this.eventId();
    const group = this.groupId();
    const attends = this.attends;
    const comment = this.commentForLeader();
    const bytes = new TextEncoder();
    if (bytes.encode(comment).length > 512 || bytes.encode(this.name.trim()).length > 64) {
      this.error.set('Bitte Name oder Bemerkung kürzen.'); return;
    }
    this.pending.set(true); this.error.set('');
    this.wp.signup({event_id:event, name:this.name.trim(), comment, attends}).subscribe({
      next: () => {
        this.pending.set(false);
        if (this.eventId() === event && this.groupId() === group) {
          this.state.set(attends ? 'yes' : 'no');
          this.name = ''; this.nickname = ''; this.comment = '';
        }
      },
      error: e => { this.pending.set(false); if(this.eventId() === event) this.error.set(e.error?.message || 'Speichern fehlgeschlagen. Bitte erneut versuchen.'); },
    });
  }
}
