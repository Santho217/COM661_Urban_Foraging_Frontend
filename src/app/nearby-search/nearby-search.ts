
import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

interface NearbySpot {
  spot_id: string;
  title: string;
  plant_species: string;
  category: string;
  hazard_rating: string;
  distance_m: number;
}

interface NearbyResponse {
  count: number;
  radius_m: number;
  data_status: string;
  spots: NearbySpot[];
}

@Component({
  selector: 'app-nearby-search',
  standalone: true,
  imports: [],
  templateUrl: './nearby-search.html',
  styleUrl: './nearby-search.css'
})
export class NearbySearch {

  private http = inject(HttpClient);

  // Example coordinates for testing only
  latitude = signal('51.5074');
  longitude = signal('-0.1278');
  radiusMetres = signal('5000');

  nearbySpots = signal<NearbySpot[]>([]);
  loading = signal(false);
  searched = signal(false);
  error = signal('');
  locationMessage = signal('');

  updateLatitude(value: string) {
    this.latitude.set(value);
  }

  updateLongitude(value: string) {
    this.longitude.set(value);
  }

  updateRadius(value: string) {
    this.radiusMetres.set(value);
  }

  searchNearby(event?: Event) {
    event?.preventDefault();

    if (this.loading()) {
      return;
    }

    this.error.set('');
    this.searched.set(false);
    this.nearbySpots.set([]);

    const lat = Number(this.latitude());
    const lon = Number(this.longitude());
    const radius = Number(this.radiusMetres());

    if (
      !this.latitude().trim() ||
      !this.longitude().trim() ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      this.error.set('Please enter valid GPS coordinates.');
      return;
    }

    if (
      !this.radiusMetres().trim() ||
      !Number.isInteger(radius) ||
      radius < 1 ||
      radius > 100000
    ) {
      this.error.set('Radius must be between 1 and 100000 metres.');
      return;
    }

    const params = new HttpParams()
      .set('lat', String(lat))
      .set('lon', String(lon))
      .set('radius_m', String(radius));

    this.loading.set(true);

    this.http.get<NearbyResponse>('/spots/nearby', { params })
      .subscribe({
        next: (response) => {
          this.nearbySpots.set(response.spots);
          this.searched.set(true);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(
            'Unable to load nearby spots. Check that Flask is running.'
          );
          this.loading.set(false);
        }
      });
  }

  useCurrentLocation() {
    this.locationMessage.set('');
    this.error.set('');

    if (!navigator.geolocation) {
      this.error.set('Your browser does not support GPS location.');
      return;
    }

    this.locationMessage.set('Requesting location permission...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.latitude.set(position.coords.latitude.toFixed(6));
        this.longitude.set(position.coords.longitude.toFixed(6));

        this.locationMessage.set(
          'Location detected. Click Search Nearby Spots to continue.'
        );
      },
      () => {
        this.locationMessage.set('');
        this.error.set(
          'Location unavailable or permission denied. Enter coordinates manually.'
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  }
}
