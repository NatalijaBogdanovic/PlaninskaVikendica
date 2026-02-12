import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Korisnik } from '../models/korisnik';
import { Zahtev } from '../models/zahtev';

@Injectable({
  providedIn: 'root'
})
export class UserService {


  private backUrl = 'http://localhost:4000/users';
  private http = inject(HttpClient);

  constructor() { }

  register(formData: FormData) {
    return this.http.post<{ message: string }>(`${this.backUrl}/register`, formData);
  }

  login(korisnicko_ime: string, lozinka: string) {
    return this.http.post<Korisnik>(`${this.backUrl}/login`, { korisnicko_ime, lozinka });
  }

  adminLogin(korisnicko_ime: string, lozinka: string) {
    return this.http.post<Korisnik>(`${this.backUrl}/admin-login`, { korisnicko_ime, lozinka });
  }

  // Dohvata sve zahteve za registraciju
  getRegistrationRequests(): Observable<Zahtev[]> {
    return this.http.get<Zahtev[]>(`${this.backUrl}/registration-requests`);
  }

  // Salje odluku (odobri/odbij) za specifican zahtev
  processRegistrationRequest(requestId: string, akcija: 'odobri' | 'odbij') {
    const data = {
      requestId: requestId,
      akcija: akcija
    };
    return this.http.post<{ message: string }>(`${this.backUrl}/process-request`, data);
  }

  changePassword(korisnicko_ime: string, stara_lozinka: string, nova_lozinka: string, ponovljena_nova_lozinka: string) {
    const data = {
      korisnicko_ime: korisnicko_ime,
      stara_lozinka: stara_lozinka,
      nova_lozinka: nova_lozinka,
      ponovljena_nova_lozinka: ponovljena_nova_lozinka
    };
    return this.http.post<{ message: string }>(`${this.backUrl}/changePassword`, data);
  }

  // Salje FormData za azuriranje profila
  // Ocekujemo da nam server vrati azuriranog korisnika
  updateUser(formData: FormData): Observable<Korisnik> {
    return this.http.put<Korisnik>(`${this.backUrl}/update`, formData);
  }


  // ADMIN FUNKCIJE
  // GET /users/admin/all-users
  adminGetAllUsers(): Observable<Korisnik[]> {
    return this.http.get<Korisnik[]>(`${this.backUrl}/admin/all-users`);
  }

  // POST /users/admin/add-user
  adminAddUser(formData: FormData): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.backUrl}/admin/add-user`, formData);
  }

  // PUT /users/admin/update-user
  adminUpdateUser(data: Korisnik): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.backUrl}/admin/update-user`, data);
  }

  // PUT /users/admin/toggle-status
  adminToggleStatus(userId: string, status: 'aktivan' | 'deaktiviran'): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.backUrl}/admin/toggle-status`, { userId, status });
  }

  // DELETE /users/admin/delete-user/:userId
  adminDeleteUser(userId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.backUrl}/admin/delete-user/${userId}`);
  }
}
