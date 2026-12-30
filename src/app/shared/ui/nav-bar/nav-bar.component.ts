import { Component, ElementRef, ViewChild, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav-bar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './nav-bar.component.css',
})
export class NavBarComponent {
  readonly open = signal(false);
  @ViewChild('menuButton') button?: ElementRef<HTMLButtonElement>;
  constructor() {
    inject(Router).events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationEnd) this.open.set(false);
    });
  }
  closeMenu() {
    this.open.set(false);
    this.button?.nativeElement.focus();
  }
}
