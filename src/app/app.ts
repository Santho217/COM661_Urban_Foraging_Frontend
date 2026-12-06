
import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders
} from '@angular/common/http';

import { NearbySearch } from './nearby-search/nearby-search';
import { HarvestCalculator } from './harvest-calculator/harvest-calculator';
import { SpotManager } from './spot-manager/spot-manager';
import { Foraging } from './services/foraging';

// ==========================================
// TYPES
// ==========================================

interface ForagingSpot {
  spot_id: string;
  title: string;
  plant_species: string;
  category: string;
  hazard_rating: string;
}

interface ForagingSpotDetail extends ForagingSpot {
  [key: string]: unknown;
}

interface SpotsResponse {
  count: number;
  data_status: string;
  spots: ForagingSpot[];
}

interface SpotDetailResponse {
  data_status: string;
  spot: ForagingSpotDetail;
}

interface RegisterResponse {
  message: string;
  username: string;
}

interface LoginResponse {
  message: string;
  username: string;
  access_token: string;
  token_type: string;
}

interface CurrentUserResponse {
  username?: string;
}

// ==========================================
// MAIN APPLICATION
// ==========================================

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    NearbySearch,
    HarvestCalculator,
    SpotManager
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  private http = inject(HttpClient);
  private foragingService = inject(Foraging);

  // ========================================
  // PLANT DATABASE
  // ========================================

  spots = signal<ForagingSpot[]>([]);
  loading = signal(true);
  error = signal('');

  // ========================================
  // PLANT SEARCH AND FILTERS
  // ========================================

  searchTerm = signal('');
  selectedCategory = signal('All');

  categories = computed(() => {
    const uniqueCategories = [
      ...new Set(
        this.spots().map(spot => spot.category)
      )
    ];

    return [
      'All',
      ...uniqueCategories.sort()
    ];
  });

  filteredSpots = computed(() => {
    const search = this.searchTerm()
      .trim()
      .toLowerCase();

    const category = this.selectedCategory();

    return this.spots().filter(spot => {
      const matchesCategory =
        category === 'All' ||
        spot.category === category;

      const searchableText = [
        spot.title,
        spot.plant_species,
        spot.category,
        spot.spot_id
      ].join(' ').toLowerCase();

      const matchesSearch =
        searchableText.includes(search);

      return matchesCategory && matchesSearch;
    });
  });

  updateSearch(value: string): void {
    this.searchTerm.set(value);
  }

  updateCategory(value: string): void {
    this.selectedCategory.set(value);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('All');
  }

  // ========================================
  // PLANT DETAILS
  // ========================================

  selectedSpot = signal<ForagingSpotDetail | null>(null);
  detailLoading = signal(false);
  detailError = signal('');

  selectedSpotJson = computed(() => {
    const spot = this.selectedSpot();

    return spot
      ? JSON.stringify(spot, null, 2)
      : '';
  });

  openSpotDetails(spot: ForagingSpot): void {
    if (this.detailLoading()) {
      return;
    }

    this.detailLoading.set(true);
    this.detailError.set('');
    this.selectedSpot.set(null);

    const spotId = encodeURIComponent(
      spot.spot_id
    );

    this.http.get<SpotDetailResponse>(
      `/spots/${spotId}`
    ).subscribe({
      next: (response) => {
        this.selectedSpot.set(response.spot);
        this.detailLoading.set(false);
      },

      error: () => {
        this.detailError.set(
          'Unable to load plant details. Please try again.'
        );
        this.detailLoading.set(false);
      }
    });
  }

  closeSpotDetails(): void {
    this.selectedSpot.set(null);
    this.detailError.set('');
  }

  // ========================================
  // AUTHENTICATION
  // ========================================

  authMode = signal<'login' | 'register'>('login');
  authUsername = signal('');
  authPassword = signal('');

  authBusy = signal(false);
  authError = signal('');
  authSuccess = signal('');

  loggedInUsername = signal('');

  // JWT is stored in memory, not localStorage.
  private accessToken = '';

  isAuthenticated = computed(() => {
    return this.loggedInUsername().length > 0;
  });

  switchAuthMode(
    mode: 'login' | 'register'
  ): void {
    this.authMode.set(mode);
    this.authPassword.set('');
    this.authError.set('');
    this.authSuccess.set('');
  }

  updateAuthUsername(value: string): void {
    this.authUsername.set(value);
  }

  updateAuthPassword(value: string): void {
    this.authPassword.set(value);
  }

  private getAuthError(
    error: HttpErrorResponse
  ): string {
    if (
      error.error &&
      typeof error.error.error === 'string'
    ) {
      return error.error.error;
    }

    if (
      error.error &&
      typeof error.error.msg === 'string'
    ) {
      return error.error.msg;
    }

    if (error.status === 0) {
      return (
        'Cannot connect to the Flask API. ' +
        'Check that the backend is running.'
      );
    }

    return 'Authentication failed. Please try again.';
  }

  // ========================================
  // REGISTER OR LOGIN
  // ========================================

  submitAuth(event: Event): void {
    event.preventDefault();

    if (this.authBusy()) {
      return;
    }

    this.authError.set('');
    this.authSuccess.set('');

    const username = this.authUsername().trim();
    const password = this.authPassword();

    if (!username || !password) {
      this.authError.set(
        'Please enter your username and password.'
      );
      return;
    }

    if (
      this.authMode() === 'register' &&
      password.length < 8
    ) {
      this.authError.set(
        'Password must contain at least 8 characters.'
      );
      return;
    }

    this.authBusy.set(true);

    // ======================================
    // REGISTRATION
    // ======================================

    if (this.authMode() === 'register') {
      this.http.post<RegisterResponse>(
        '/auth/register',
        { username, password }
      ).subscribe({
        next: (response) => {
          this.authBusy.set(false);
          this.authPassword.set('');
          this.authMode.set('login');

          this.authSuccess.set(
            `${response.username} registered successfully. ` +
            'You can now log in.'
          );
        },

        error: (error: HttpErrorResponse) => {
          this.authBusy.set(false);
          this.authError.set(
            this.getAuthError(error)
          );
        }
      });

      return;
    }

    // ======================================
    // LOGIN: STEP 1 - REQUEST JWT
    // ======================================

    this.http.post<LoginResponse>(
      '/auth/login',
      { username, password }
    ).subscribe({
      next: (response) => {
        this.authPassword.set('');

        if (!response.access_token) {
          this.authBusy.set(false);
          this.authError.set(
            'The server did not return a login token.'
          );
          return;
        }

        // Save token in memory for this session.
        this.accessToken = response.access_token;

        // Verify the token before opening dashboard.
        this.verifyJwtAndLogin(response.username);
      },

      error: (error: HttpErrorResponse) => {
        this.authBusy.set(false);
        this.authError.set(
          this.getAuthError(error)
        );
      }
    });
  }

  // ========================================
  // LOGIN: STEP 2 - VERIFY JWT WITH FLASK
  // ========================================

  private verifyJwtAndLogin(username: string): void {

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.accessToken}`
    });

    this.http.get<CurrentUserResponse>(
      '/auth/me',
      { headers }
    ).subscribe({
      next: (profile) => {

        // Reject an unexpected identity mismatch.
        if (
          profile.username &&
          profile.username !== username
        ) {
          this.accessToken = '';
          this.authBusy.set(false);
          this.authError.set(
            'Account verification failed.'
          );
          return;
        }

        // Flask accepted our JWT.
        // Only now do we unlock the dashboard.

        this.foragingService.setAccessToken(this.accessToken);
        this.loggedInUsername.set(username);
        this.authBusy.set(false);

        this.authSuccess.set(
          `Welcome, ${username}! Your account was verified.`
        );

        // Load the plant database after login.
        this.loadSpots();
      },

      error: (error: HttpErrorResponse) => {

        // JWT rejected, expired or unavailable.
        this.accessToken = '';
        this.loggedInUsername.set('');
        this.authBusy.set(false);

        this.authError.set(
          'JWT verification failed: ' +
          this.getAuthError(error)
        );
      }
    });
  }

  // ========================================
  // LOGOUT
  // ========================================

  logout(): void {
    this.foragingService.setAccessToken('');
    this.accessToken = '';
    this.loggedInUsername.set('');

    this.authUsername.set('');
    this.authPassword.set('');
    this.authMode.set('login');

    this.authError.set('');
    this.authSuccess.set(
      'You have logged out successfully.'
    );

    // Clear previously loaded plant records.
    this.spots.set([]);
    this.loading.set(true);
    this.error.set('');

    this.clearFilters();
    this.closeSpotDetails();
  }

  // ========================================
  // LOAD PLANTS AFTER VERIFIED LOGIN
  // ========================================

  refreshSpots(): void {
    this.loadSpots();
  }

  private loadSpots(): void {

    this.loading.set(true);
    this.error.set('');

    this.http.get<SpotsResponse>(
      '/spots'
    ).subscribe({
      next: (response) => {
        if (!this.isAuthenticated()) {
          return;
        }

        this.spots.set(response.spots);
        this.error.set('');
        this.loading.set(false);
      },

      error: () => {
        if (!this.isAuthenticated()) {
          return;
        }

        this.error.set(
          'Unable to load foraging spots. ' +
          'Check that the Flask API is running.'
        );

        this.loading.set(false);
      }
    });
  }

}
