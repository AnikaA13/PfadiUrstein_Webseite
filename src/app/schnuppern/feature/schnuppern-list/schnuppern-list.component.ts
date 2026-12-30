import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StufenService } from '../../../ueber-uns/data/stufen.service';
@Component({
  selector: 'app-schnuppern-list',
  imports:[HeaderComponent, BandComponent, RouterLink], changeDetection: ChangeDetectionStrategy.Eager,
 templateUrl:'./schnuppern-list.component.html'})
export class SchnuppernListComponent {
  readonly stufen = inject(StufenService).stufen;
}
