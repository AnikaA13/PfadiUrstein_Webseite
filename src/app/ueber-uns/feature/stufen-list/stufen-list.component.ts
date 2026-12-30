import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { StufenService } from '../../data/stufen.service';

@Component({
  selector: 'app-stufen-list',
  imports: [HeaderComponent, BandComponent, RouterLink],
  templateUrl: './stufen-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './stufen-list.component.css',
})
export class StufenListComponent {
  stufen = inject(StufenService).stufen;
}
