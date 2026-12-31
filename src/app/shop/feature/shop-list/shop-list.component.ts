import { Component, ElementRef, ViewChild, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { WordpressApiService, publicApi } from '../../../shared/data/wordpress-api.service';
import { Product } from '../../../shared/models/wp-types';

interface CartItem { product: Product; size: string; quantity: number }
const currency = new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' });
const blank = () => ({ name: '', email: '', phone: '', address: '', notes: '' });

@Component({
  selector: 'app-shop-list',

  imports: [HeaderComponent, BandComponent, FormsModule, LoadStatusComponent, NgTemplateOutlet],
  styleUrl: './shop-list.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './shop-list.component.html',
})
export class ShopListComponent {
  private readonly wp = inject(WordpressApiService);
  readonly products = this.wp.products;
  readonly cart = signal<CartItem[]>([]);
  readonly total = computed(() => this.cart().reduce((sum, line) => sum + line.product.cents * line.quantity, 0));
  readonly selected: Record<number,string> = {};
  @ViewChild('checkout') private checkout?: ElementRef<HTMLDialogElement>;
  @ViewChild('confirmation') private confirmation?: ElementRef<HTMLElement>;
  readonly cartCount = computed(() => this.cart().reduce((sum, line) => sum + line.quantity, 0));
  customer = blank();
  pending = signal(false);
  error = signal('');
  receipt = signal<{id:number;cents:number} | null>(null);
  private lastAttempt?: { hash: string; key: string };
  money(cents: number) { return currency.format(cents / 100); }
  add(product: Product) {
    const size = this.selected[product.id] ?? '';
    if (this.pending() || (product.sizes.length && !product.sizes.includes(size))) return;
    const line = this.cart().find(l => l.product.id === product.id && l.size === size);
    if (line) this.change(line, 1);
    else this.cart.update(cart => [...cart, {product, size, quantity:1}]);
    this.receipt.set(null);
  }
  change(line: CartItem, delta: number) {
    if (this.pending()) return;
    this.cart.update(cart => cart.map(item => item === line ? {...line, quantity:Math.min(99, line.quantity + delta)} : item)
      .filter(item => item.quantity > 0));
  }
  // Keep only the digest and UUID across reloads; the contact details stay in the form.
  private async keyFor(body: object) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(body)));
    const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    let attempt = this.lastAttempt;
    try { attempt ??= JSON.parse(sessionStorage.getItem('urstein-checkout') || 'null'); } catch { /* Storage is optional. */ }
    if (attempt?.hash !== hash) attempt = {hash, key:crypto.randomUUID()};
    this.lastAttempt = attempt;
    try { sessionStorage.setItem('urstein-checkout', JSON.stringify(attempt)); } catch { /* Retry in this tab still works. */ }
    return attempt.key;
  }
  async submit() {
    if (this.pending() || !this.cart().length || !this.customer.name.trim()) return;
    this.pending.set(true); this.error.set('');
    const items = this.cart().map(({product,size,quantity}) => ({id:product.id, size, quantity, cents:product.cents}))
      .sort((a,b) => a.id - b.id || a.size.localeCompare(b.size));
    const body = {...this.customer, items};
    try {
      const key = await this.keyFor(body);
      this.wp.http.post<{id:number;cents:number}>(publicApi + '/orders', {...body,key}).subscribe({
        next: receipt => {
          this.checkout?.nativeElement.close();
          this.receipt.set(receipt); this.cart.set([]); this.customer = blank(); this.lastAttempt = undefined;
          try { sessionStorage.removeItem('urstein-checkout'); } catch { /* Optional storage. */ }
          this.pending.set(false);
          // The confirmation is rendered after this change; bring it into view.
          setTimeout(() => this.confirmation?.nativeElement.scrollIntoView({block:'start'}));
        },
        error: e => {
          this.pending.set(false); this.error.set(e.error?.message || 'Bestellung noch nicht bestätigt. Bitte erneut versuchen.');
          if (e.status === 409) this.products.retry();
        },
      });
    } catch { this.pending.set(false); this.error.set('Bestellung konnte nicht vorbereitet werden. Bitte erneut versuchen.'); }
  }
}
