import { Component, Injector, afterNextRender, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { SwissDatePipe } from '../../../shared/ui/swiss-date.pipe';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { WpEvent } from '../../../shared/models/wp-types';
import { STUFE_GROUP_IDS, StufenService } from '../../../ueber-uns/data/stufen.service';
import { EventService, GroupWithNextEvent } from '../../data/event.service';
import { SignupComponent } from '../../ui/signup.component';

/** One card: a Stufe with its upcoming activities */
interface Card { id: number; title: string; color: string; nextEvent: WpEvent | null; later: WpEvent[]; placeName: string }

@Component({
  selector: 'app-aktivitaeten-list',

  imports: [HeaderComponent, BandComponent, LoadStatusComponent, SwissDatePipe, RouterLink, SignupComponent],
  templateUrl: './aktivitaeten-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './aktivitaeten-list.component.css',
})
export class AktivitaetenListComponent {
  readonly wp = inject(WordpressApiService);
  private readonly events = inject(EventService);
  private readonly stufen = inject(StufenService).stufen;
  private readonly injector = inject(Injector);
  readonly chosenId = signal<number | null>(null);
  /** Whether the signup form is folded open */
  readonly open = signal(false);
  readonly cards = computed((): Card[] => {
    const groups = this.events.groupsWithNextEvent();
    // A Stufe can have several WordPress groups. Their activities are shown as one list.
    const card = (title: string, color: string, members: GroupWithNextEvent[]): Card => {
      const all = members.flatMap(item => item.nextEvent ? [item.nextEvent, ...item.later] : []);
      const upcoming = [...new Map(all.map(event => [event.id, event])).values()]
        .sort((a, b) => new Date(a.meta.start_time).getTime() - new Date(b.meta.start_time).getTime());
      const nextEvent = upcoming[0] ?? null;
      const owner = members.find(item => item.nextEvent && item.nextEvent.id === nextEvent?.id) ?? members[0];
      return { id: owner.group.id, title, color, nextEvent, later: upcoming.slice(1), placeName: nextEvent ? owner.placeName : '' };
    };
    const known = this.stufen().flatMap(stufe => {
      const members = groups.filter(item => STUFE_GROUP_IDS[stufe.id].includes(item.group.id));
      return members.length ? [card(stufe.name, stufe.color, members)] : [];
    });
    const mapped = new Set(Object.values(STUFE_GROUP_IDS).flat());
    return [...known, ...groups.filter(item => !mapped.has(item.group.id))
      .map(item => card(item.group.title, item.group.color || 'var(--background1)', [item]))];
  });
  /** Stufen that can be picked in the signup form */
  readonly choices = computed(() => this.cards().filter(card => card.nextEvent).map(({id, title}) => ({id, title})));
  readonly selected = computed((): Card | undefined => {
    const open = this.cards().filter(card => card.nextEvent);
    return open.find(card => card.id === this.chosenId()) ?? open[0];
  });

  /** Opens the signup form for a Stufe, or closes it when it is already open for that Stufe */
  toggle(id: number) {
    if (this.open() && this.selected()?.id === id) { this.open.set(false); return; }
    this.chosenId.set(id);
    this.open.set(true);
    afterNextRender(() => document.getElementById('signup-name')?.focus({preventScroll:true}), {injector: this.injector});
    // Scroll once the form has unfolded, otherwise the page is not yet tall enough
    setTimeout(() => document.getElementById('aktivitaet-anmeldung')?.scrollIntoView({block:'start', behavior:'smooth'}), 320);
  }
}
