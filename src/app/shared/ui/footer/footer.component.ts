import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  readonly links = [['/schnuppern','Schnuppern'],['/lager','Lager'],['/pfadiheim','Pfadiheim'],['/kalender','Kalender'],
    ['/bilder','Bilder'],['/wiki','Pfadi ABC'],['/jubilaeum','Jubiläum'],['/suche','Suche'],['/impressum','Impressum und Datenschutz']];
}
