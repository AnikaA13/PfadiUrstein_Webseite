import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  /** Photo in assets/Pictures without the -1280/-2560 suffix, one per page */
  readonly image = input('header-zelte');
  /** CSS object-position to keep the subject in view */
  readonly position = input('50% 55%');
  /** Optional sentence or two shown on the photo, directly under the title */
  readonly lead = input('');

  readonly src = computed(() => `assets/Pictures/${this.image()}-1280.jpg`);
  readonly srcset = computed(() =>
    `assets/Pictures/${this.image()}-1280.jpg 1280w, assets/Pictures/${this.image()}-2560.jpg 2560w`);
}
