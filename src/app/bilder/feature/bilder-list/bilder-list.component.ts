import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { LightboxComponent } from '../../../shared/ui/lightbox/lightbox.component';
import { BilderService } from '../../data/bilder.service';

/** The photo albums and one album, both behind the photo password */
@Component({
  imports: [HeaderComponent, BandComponent, LoadStatusComponent, LightboxComponent, FormsModule, RouterLink],
  selector: 'app-bilder-list',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './bilder-list.component.css',
  templateUrl: './bilder-list.component.html',
})
export class BilderListComponent {
  readonly bilder = inject(BilderService);
  /** Empty on the overview, the album on /bilder/gallery/:slug */
  readonly slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map(params => params.get('slug') ?? '')), { requireSync: true });

  readonly albums = rxResource({
    params: () => this.bilder.unlocked() && !this.slug() ? true : undefined,
    stream: () => this.bilder.albums(),
  });
  readonly gallery = rxResource({
    params: () => this.bilder.unlocked() && this.slug() ? this.slug() : undefined,
    stream: ({ params }) => this.bilder.gallery(params),
  });
  /** Loading and error state of the request of this page, in the form app-load-status reads */
  readonly state = computed(() => {
    const request = this.slug() ? this.gallery : this.albums;
    return Object.assign(() => [], {
      loading: () => request.isLoading(),
      error: () => !!request.error() && !this.missing(),
      retry: () => { request.reload(); },
    });
  });
  readonly title = computed(() => this.gallery.hasValue() ? this.gallery.value().title : 'Bilder');

  password = '';
  readonly pending = signal(false);
  readonly error = signal('');

  missing() { return (this.gallery.error() as HttpErrorResponse | undefined)?.status === 404; }

  unlock() {
    if (this.pending() || !this.password) return;
    this.pending.set(true);
    this.error.set('');
    this.bilder.unlock(this.password).subscribe({
      next: () => { this.pending.set(false); this.password = ''; },
      error: (e: HttpErrorResponse) => {
        this.pending.set(false);
        this.error.set(e.error?.message || 'Das Passwort konnte nicht geprüft werden. Bitte nochmals versuchen.');
      },
    });
  }
}
