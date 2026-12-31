import { Routes } from '@angular/router';
import { HomeListComponent } from './home/feature/home-list/home-list.component';
import { AktivitaetenListComponent } from './aktivitaeten/feature/aktivitaeten-list/aktivitaeten-list.component';
import { UeberUnsListComponent } from './ueber-uns/feature/ueber-uns-list/ueber-uns-list.component';
import { UeberUnsLeiterteamComponent } from './ueber-uns/feature/ueber-uns-leiterteam/ueber-uns-leiterteam.component';
import { StufenListComponent } from './ueber-uns/feature/stufen-list/stufen-list.component';
import { StufenDetailComponent } from './ueber-uns/feature/stufen-detail/stufen-detail.component';
import { DownloadsListComponent } from './downloads/feature/downloads-list/downloads-list.component';
import { ShopListComponent } from './shop/feature/shop-list/shop-list.component';
import { KontaktListComponent } from './kontakt/feature/kontakt-list/kontakt-list.component';
import { ElternkomiteListComponent } from './elternkomitee/feature/elternkomitee-list/elternkomitee-list.component';
import { LagerListComponent } from './lager/feature/lager-list/lager-list.component';
import { SchnuppernListComponent } from './schnuppern/feature/schnuppern-list/schnuppern-list.component';
import { DetailComponent } from './shared/ui/detail.component';
import { InformationComponent } from './shared/ui/information.component';
import { ArchiveComponent } from './shared/ui/archive.component';
import { BilderListComponent } from './bilder/feature/bilder-list/bilder-list.component';

export const appRoutes: Routes = [
  {path:'', pathMatch:'full', component:HomeListComponent, title:'Startseite'},
  {path:'home', redirectTo:'', pathMatch:'full'},
  {path:'aktivitaeten',component:AktivitaetenListComponent,title:'Aktivitäten'},
  {path:'lager',component:LagerListComponent,title:'Lager'},
  {path:'ueber-uns',component:UeberUnsListComponent,title:'Über uns'},
  {path:'leiterteam',component:UeberUnsLeiterteamComponent,title:'Leiterteam'},
  {path:'stufen',component:StufenListComponent,title:'Stufen'},
  {path:'stufen/:id',component:StufenDetailComponent,title:route => ({biber:'Biberstufe',woelfe:'Wolfsstufe',pfader:'Pfadistufe',pio:'Piostufe'}[route.params['id'] as string] || 'Stufe nicht gefunden')},
  {path:'downloads',component:DownloadsListComponent,title:'Downloads'},
  {path:'shop',component:ShopListComponent,title:'Pfadi-Shop'},
  {path:'kontakt',component:KontaktListComponent,title:'Kontakt'},
  {path:'elternkomitee',component:ElternkomiteListComponent,title:'Elternkomitee'},
  {path:'abteilungskomitee', redirectTo:'elternkomitee', pathMatch:'full'},
  // Removed pages: old links land on the closest page that still exists
  {path:'kalender', redirectTo:'aktivitaeten', pathMatch:'full'},
  {path:'jubilaeum', redirectTo:'bilder', pathMatch:'full'},
  {path:'schnuppern',component:SchnuppernListComponent,title:'Schnuppern'},
  ...Object.entries({apv:'Alt-Pfader-Verein',pfadiheim:'Pfadiheim',
    impressum:'Impressum und Datenschutz',offline:'Offline'})
    .map(([path,label]) => ({path,title:label,data:{label},component:InformationComponent})),
  {path:'bilder',component:BilderListComponent,title:'Bilder'},
  {path:'bilder/gallery/:slug',component:BilderListComponent,title:'Bilder'},
  {path:'suche',component:ArchiveComponent,title:'Suche',data:{label:'Suche'}},
  {path:'wiki', redirectTo:'ueber-uns', pathMatch:'full'},
  ...['event','camp','news','download'].map(kind => ({path:kind+'/:slug',data:{kind},component:DetailComponent})),
  {path:'**',component:DetailComponent},
];
