import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { LeiterProfilComponent } from '../../shared/leiter-profil/leiter-profil.component';
import { StufenCarouselComponent } from '../../shared/stufen-carousel/stufen-carousel.component';
import { StufenService, STUFE_GROUP_IDS } from '../../data/stufen.service';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';

@Component({
  selector: 'app-stufen-detail',

  imports: [HeaderComponent, BandComponent, LeiterProfilComponent, StufenCarouselComponent, LoadStatusComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './stufen-detail.component.html',
})
export class StufenDetailComponent {
  readonly flippedCard = signal<string | null>(null);
  onCardClick(id: string) { this.flippedCard.update(value => value === id ? null : id); }
  readonly wp = inject(WordpressApiService);
  private readonly service = inject(StufenService);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap, {requireSync:true});
  private readonly query = toSignal(this.route.queryParamMap, {requireSync:true});
  readonly stufe = computed(() => this.service.getById(this.params().get('id') ?? ''));
  readonly groupIds = computed(() => (STUFE_GROUP_IDS[this.stufe()?.id ?? ''] ?? [])
    .filter(id => !this.query().has('gruppe') || id === Number(this.query().get('gruppe'))));
  readonly groups = computed(() => this.wp.groups().filter(g => this.groupIds().includes(g.id)));
  readonly leiter = computed(() => this.wp.leiterteam().filter(p => this.groupIds().includes(p.groupId)));
}
