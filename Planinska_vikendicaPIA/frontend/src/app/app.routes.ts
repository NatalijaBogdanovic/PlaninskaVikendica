import { Routes } from '@angular/router';
import { RegisterComponent } from './register/register.component';
import { VlasnikComponent } from './vlasnik/vlasnik.component';
import { TuristaComponent } from './turista/turista.component';
import { LoginComponent } from './login/login.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { AdminHomepgComponent } from './admin-homepg/admin-homepg.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { VlasnikDodavanjeVikendiceComponent } from './vlasnik-dodavanje-vikendice/vlasnik-dodavanje-vikendice.component';
import { VlasnikMojeVikendiceComponent } from './vlasnik-moje-vikendice/vlasnik-moje-vikendice.component';
import { VlasnikUredjivanjeVikendiceComponent } from './vlasnik-uredjivanje-vikendice/vlasnik-uredjivanje-vikendice.component';
import { ProfilnaVlasnikComponent } from './profilna-vlasnik/profilna-vlasnik.component';
import { VlasnikRezervacijeComponent } from './vlasnik-rezervacije/vlasnik-rezervacije.component';
import { TuristaRezervacijeComponent } from './turista-rezervacije/turista-rezervacije.component';
import { TuristaDetaljiVikendiceComponent } from './turista-detalji-vikendice/turista-detalji-vikendice.component';
import { TuristaVikendiceComponent } from './turista-vikendice/turista-vikendice.component';
import { TuristaProfilComponent } from './turista-profil/turista-profil.component';
import { AdminKorisniciComponent } from './admin-korisnici/admin-korisnici.component';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'turista',
    component: TuristaComponent, // Novi layout
    children: [
      { path: '', redirectTo: 'profil', pathMatch: 'full' },
      { path: 'profil', component: TuristaProfilComponent }, // Profil turiste
      { path: 'vikendice', component: TuristaVikendiceComponent }, // Lista svih vikendica
      { path: 'vikendica/:id', component: TuristaDetaljiVikendiceComponent }, // Detalji jedne
      { path: 'rezervacije', component: TuristaRezervacijeComponent } // Lista rezervacija
    ]
  },
  { path: 'admin-login', component: AdminLoginComponent },
  { path: 'admin-homepg', component: AdminHomepgComponent },
  { path: 'admin-korisnici', component: AdminKorisniciComponent },
  { path: 'change-password', component: ChangePasswordComponent },
  {
    path: 'vlasnik',
    component: VlasnikComponent, // Glavni layout/meni
    children: [
      { path: '', redirectTo: 'profil', pathMatch: 'full' }, // Podrazumevano
      { path: 'profil', component: ProfilnaVlasnikComponent }, // http://.../vlasnik/profil
      { path: 'moje-vikendice', component: VlasnikMojeVikendiceComponent },
      { path: 'dodaj-vikendicu', component: VlasnikDodavanjeVikendiceComponent },
      { path: 'uredi-vikendicu/:id', component: VlasnikUredjivanjeVikendiceComponent },
      { path: 'rezervacije', component: VlasnikRezervacijeComponent } // Placeholder
    ]
  },
];
