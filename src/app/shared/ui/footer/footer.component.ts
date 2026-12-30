import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
  readonly links = [['/pfadiheim','Pfadiheim'],['/downloads','Downloads'],['/shop','Shop'],
    ['/bilder','Bilder'],['/wiki','Pfadi ABC'],['/suche','Suche']];
}
