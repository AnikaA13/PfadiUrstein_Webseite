import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { PageCardComponent } from '../../../shared/ui/page-card/page-card.component';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { SwissDatePipe } from '../../../shared/ui/swiss-date.pipe';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { STUFE_GROUP_IDS } from '../../../ueber-uns/data/stufen.service';
import { EventService, GroupWithNextEvent } from '../../data/event.service';
import { SignupComponent } from '../../ui/signup.component';

const stages = {
  biber: {title:'Biberstufe', color:'var(--color-red-500)', badge:'bg-red-100 text-red-600', icon:'🦦'},
  woelfe: {title:'Wolfsstufe', color:'var(--color-orange-400)', badge:'bg-orange-100 text-orange-600', icon:'🐺'},
  pfader: {title:'Pfadistufe', color:'var(--color-green-600)', badge:'bg-green-100 text-green-600', icon:'⚜️'},
  pio: {title:'Piostufe', color:'var(--color-purple-600)', badge:'bg-purple-100 text-purple-600', icon:'⚜️'},
};

@Component({
  selector: 'app-aktivitaeten-list',

  imports: [HeaderComponent, PageCardComponent, LoadStatusComponent, SwissDatePipe, RouterLink, SignupComponent],
  templateUrl: './aktivitaeten-list.component.html',
  styleUrl: './aktivitaeten-list.component.css',
})
export class AktivitaetenListComponent {
  readonly wp = inject(WordpressApiService);
  private readonly events = inject(EventService);
  readonly chosenId = signal<number | null>(null);
  readonly cards = computed(() => {
    const groups = this.events.groupsWithNextEvent();
    const card = (stage: typeof stages.biber, members: GroupWithNextEvent[]) => ({
      stage, members, current: members.find(item => item.group.id === this.chosenId())
        ?? members.find(item => item.nextEvent) ?? members[0],
    });
    const known = Object.entries(stages).flatMap(([id, stage]) => {
      const members = groups.filter(item => STUFE_GROUP_IDS[id].includes(item.group.id));
      return members.length ? [card(stage, members)] : [];
    });
    const mapped = new Set(Object.values(STUFE_GROUP_IDS).flat());
    return [...known, ...groups.filter(item => !mapped.has(item.group.id)).map(item => card({
      title:item.group.title, color:item.group.color || '#995052', badge:'bg-gray-100', icon:'⚜️',
    }, [item]))];
  });
  readonly choices = computed(() => this.cards().flatMap(({stage, members}) => members
    .filter(item => item.nextEvent)
    .map(({group}) => ({id:group.id, groupName:group.title, title:members.length > 1 ? stage.title+' · '+group.title : stage.title}))));
  readonly selected = computed(() => {
    const groups = this.events.groupsWithNextEvent();
    return groups.find(item => item.group.id === this.chosenId()) ?? groups.find(item => item.nextEvent);
  });

  selectGroup(id: number) {
    this.chosenId.set(id);
    document.getElementById('signup-name')?.focus({preventScroll:true});
    document.getElementById('aktivitaet-anmeldung')?.scrollIntoView({block:'start'});
  }
}
