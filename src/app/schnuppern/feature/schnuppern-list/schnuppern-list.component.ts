import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { PageCardComponent } from '../../../shared/ui/page-card/page-card.component';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StufenService } from '../../../ueber-uns/data/stufen.service';
@Component({
  selector: 'app-schnuppern-list',
  imports:[HeaderComponent, PageCardComponent, RouterLink], templateUrl:'./schnuppern-list.component.html'})
export class SchnuppernListComponent {
  readonly stufen = inject(StufenService).stufen;
}
