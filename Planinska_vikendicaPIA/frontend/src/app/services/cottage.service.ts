import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Statistika } from '../models/statistika';
import { Observable } from 'rxjs';
import { Vikendica } from '../models/vikendica';

@Injectable({
  providedIn: 'root'
})
export class CottageService {
  private uri = 'http://localhost:4000/cottages';
  private http = inject(HttpClient);

  constructor() { }

  // Dohvatanje statistike
  getHomepageStats(): Observable<Statistika> {
    return this.http.get<Statistika>(`${this.uri}/stats`);
  }

  // Dohvatanje vikendica (sa pretragom/sortiranjem)
  getAllCottages(naziv: string, mesto: string, sortBy: string, sortOrder: string): Observable<Vikendica[]> {

    let params = new HttpParams();
    if (naziv) params = params.append('naziv', naziv);
    if (mesto) params = params.append('mesto', mesto);
    if (sortBy) params = params.append('sortBy', sortBy);
    if (sortOrder) params = params.append('sortOrder', sortOrder);

    return this.http.get<Vikendica[]>(this.uri, { params: params });
  }

  addCottage(formData: FormData) {
    return this.http.post<{ message: string }>(`${this.uri}/add`, formData);
  }

  // Dohvata sve vikendice za datog vlasnika
  getOwnerCottages(ownerId: string): Observable<Vikendica[]> {
    return this.http.get<Vikendica[]>(`${this.uri}/owner/${ownerId}`);
  }

  deleteCottage(cottageId: string, ownerId: string) {
    // Saljemo ownerId u telu radi provere na backendu
    const options = {
      body: {
        ownerId: ownerId
      }
    };
    return this.http.delete<{ message: string }>(`${this.uri}/${cottageId}`, options);
  }

  // Dohvata podatke za JEDNU vikendicu
  getCottageById(id: string): Observable<Vikendica> {
    return this.http.get<Vikendica>(`${this.uri}/${id}`);
  }

  // NOVA VERZIJA: Salje FormData
  updateCottage(id: string, formData: FormData): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.uri}/${id}`, formData);
  }
}
