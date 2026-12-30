import { Component } from '@angular/core';


@Component({
  selector: 'app-carousel',
  standalone: true,
  imports: [],
  templateUrl: './carousel.component.html',
})
export class CarouselComponent {
  slides = [
    {
      url: 'assets/Pictures/bergsee.jpg',
      title: 'Bergsee',
    },
    {
      url: 'assets/Pictures/wald.jpg',
      title: 'Wald',
    },
  ];
  currentIndex = 0;

  next() {
    this.currentIndex = (this.currentIndex + 1) % this.slides.length;
  }

  prev() {
    this.currentIndex =
      (this.currentIndex - 1 + this.slides.length) % this.slides.length;
  }

  goToSlide(index: number) {
    this.currentIndex = index;
  }
}
