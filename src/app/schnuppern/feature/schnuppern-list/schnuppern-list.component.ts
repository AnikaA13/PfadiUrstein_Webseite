import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { PageCardComponent } from '../../../shared/ui/page-card/page-card.component';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-schnuppern-list',
  imports:[HeaderComponent, PageCardComponent, RouterLink], templateUrl:'./schnuppern-list.component.html'})
export class SchnuppernListComponent {}
