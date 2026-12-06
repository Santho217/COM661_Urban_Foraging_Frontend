
import { Injectable, inject } from '@angular/core';

import {
  HttpClient,
  HttpHeaders,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

// ==========================================
// FORAGING DATA TYPES
// ==========================================

export interface ForagingSpot {
  spot_id: string;
  title: string;
  plant_species: string;
  category: string;
  hazard_rating: string;
  location?: {
    type: string;
    coordinates: number[];
  };
}

export interface ForagingSpotDetail extends ForagingSpot {
  [key: string]: unknown;
}

export interface SpotsResponse {
  count: number;
  data_status: string;
  spots: ForagingSpot[];
}

export interface SpotDetailResponse {
  data_status: string;
  spot: ForagingSpotDetail;
}

export interface NearbySpot extends ForagingSpot {
  distance_m: number;
}

export interface NearbyResponse {
  count: number;
  radius_m: number;
  data_status: string;
  spots: NearbySpot[];
}

// Data needed to create a new spot

export interface NewForagingSpot {
  spot_id: string;
  title: string;
  plant_species: string;
  category: string;
  hazard_rating?: string;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
}

// Fields allowed by the Flask update endpoint

export type SpotUpdate = Partial<
  Pick<
    ForagingSpot,
    'title' | 'plant_species' | 'category' | 'hazard_rating'
  >
>;

export interface SpotActionResponse {
  message: string;
  spot_id: string;
}

// ==========================================
// FORAGING API SERVICE
// ==========================================

@Injectable({
  providedIn: 'root'
})
export class Foraging {

  private http = inject(HttpClient);


  private accessToken = '';

  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.accessToken}`
    });
  }

  private readonly apiUrl = '/spots';

  // ========================================
  // GET - Retrieve plant records
  // ========================================

  getSpots(): Observable<SpotsResponse> {

    return this.http.get<SpotsResponse>(
      this.apiUrl
    );

  }

  // ========================================
  // GET - Retrieve one plant
  // ========================================

  getSpot(
    spotId: string
  ): Observable<SpotDetailResponse> {

    const id = encodeURIComponent(spotId);

    return this.http.get<SpotDetailResponse>(
      `${this.apiUrl}/${id}`
    );

  }

  // ========================================
  // GET - Search nearby locations
  // ========================================

  getNearbySpots(
    latitude: number,
    longitude: number,
    radiusMetres: number
  ): Observable<NearbyResponse> {

    const params = new HttpParams()
      .set('lat', latitude.toString())
      .set('lon', longitude.toString())
      .set('radius_m', radiusMetres.toString());

    return this.http.get<NearbyResponse>(
      `${this.apiUrl}/nearby`,
      { params }
    );

  }

  // ========================================
  // POST - Create a foraging spot
  // ========================================

  createSpot(
    spot: NewForagingSpot
  ): Observable<SpotActionResponse> {

    return this.http.post<SpotActionResponse>(
      this.apiUrl,
      spot,
      { headers: this.authHeaders() }
    );

  }

  // ========================================
  // PUT - Update an existing spot
  // ========================================

  updateSpot(
    spotId: string,
    changes: SpotUpdate
  ): Observable<SpotActionResponse> {

    const id = encodeURIComponent(spotId);

    return this.http.put<SpotActionResponse>(
      `${this.apiUrl}/${id}`,
      changes,
      { headers: this.authHeaders() }
    );

  }

  // ========================================
  // DELETE - Remove a foraging spot
  // ========================================

  deleteSpot(
    spotId: string
  ): Observable<SpotActionResponse> {

    const id = encodeURIComponent(spotId);

    return this.http.delete<SpotActionResponse>(
      `${this.apiUrl}/${id}`,
      { headers: this.authHeaders() }
    );

  }

}
