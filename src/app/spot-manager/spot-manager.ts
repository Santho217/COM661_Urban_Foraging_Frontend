
import {
  Component,
  inject,
  output,
  signal
} from '@angular/core';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  Foraging,
  NewForagingSpot,
  SpotUpdate
} from '../services/foraging';

// ==========================================
// COM661 COURSEWORK 2
// URBAN FORAGING EXPLORER
// CREATE / EDIT / DELETE SPOT MANAGER
// ==========================================

type ManagerMode = 'create' | 'edit' | 'delete';

@Component({
  selector: 'app-spot-manager',
  standalone: true,
  imports: [],
  templateUrl: './spot-manager.html',
  styleUrl: './spot-manager.css'
})
export class SpotManager {

  private foragingService = inject(Foraging);

  // Notify the dashboard when data changes.
  spotsChanged = output<void>();

  // ========================================
  // FORM STATE
  // ========================================

  mode = signal<ManagerMode>('create');

  spotId = signal('');
  title = signal('');
  plantSpecies = signal('');
  category = signal('');
  hazardRating = signal('Not assessed');

  // Default fictional demonstration coordinates.
  latitude = signal('51.5074');
  longitude = signal('-0.1278');

  // Editing state.
  editLoaded = signal(false);

  // Deletion requires matching confirmation.
  deleteSpotId = signal('');
  deleteConfirmation = signal('');

  // Request feedback.
  busy = signal(false);
  error = signal('');
  success = signal('');

  // ========================================
  // SWITCH CREATE / EDIT / DELETE
  // ========================================

  setMode(nextMode: ManagerMode): void {

    if (this.busy()) {
      return;
    }

    this.mode.set(nextMode);

    this.clearMessages();
    this.clearFields();

  }

  // ========================================
  // UPDATE FORM INPUTS
  // ========================================

  updateSpotId(value: string): void {
    this.spotId.set(value);
    this.editLoaded.set(false);
    this.clearMessages();
  }

  updateTitle(value: string): void {
    this.title.set(value);
    this.clearMessages();
  }

  updatePlantSpecies(value: string): void {
    this.plantSpecies.set(value);
    this.clearMessages();
  }

  updateCategory(value: string): void {
    this.category.set(value);
    this.clearMessages();
  }

  updateHazardRating(value: string): void {
    this.hazardRating.set(value);
    this.clearMessages();
  }

  updateLatitude(value: string): void {
    this.latitude.set(value);
    this.clearMessages();
  }

  updateLongitude(value: string): void {
    this.longitude.set(value);
    this.clearMessages();
  }

  updateDeleteSpotId(value: string): void {
    this.deleteSpotId.set(value);
    this.clearMessages();
  }

  updateDeleteConfirmation(value: string): void {
    this.deleteConfirmation.set(value);
    this.clearMessages();
  }

  // ========================================
  // COMMON HELPERS
  // ========================================

  clearMessages(): void {
    this.error.set('');
    this.success.set('');
  }

  clearFields(): void {

    this.spotId.set('');
    this.title.set('');
    this.plantSpecies.set('');
    this.category.set('');
    this.hazardRating.set('Not assessed');

    this.latitude.set('51.5074');
    this.longitude.set('-0.1278');

    this.editLoaded.set(false);

    this.deleteSpotId.set('');
    this.deleteConfirmation.set('');

  }

  private getErrorMessage(
    error: HttpErrorResponse
  ): string {

    if (
      error.error &&
      typeof error.error.error === 'string'
    ) {
      return error.error.error;
    }

    if (error.status === 0) {
      return (
        'Unable to connect to the Flask API. ' +
        'Check that your backend is running.'
      );
    }

    return (
      'The operation could not be completed. ' +
      'Please try again.'
    );

  }

  // ========================================
  // GET - LOAD EXISTING RECORD FOR EDITING
  // ========================================

  loadSpotForEditing(): void {

    if (this.busy() || this.mode() !== 'edit') {
      return;
    }

    this.clearMessages();
    this.editLoaded.set(false);

    const id = this.spotId().trim();

    if (!id) {
      this.error.set('Enter a Spot ID to load.');
      return;
    }

    this.busy.set(true);

    this.foragingService.getSpot(id).subscribe({

      next: (response) => {

        const spot = response.spot;

        this.title.set(spot.title);
        this.plantSpecies.set(spot.plant_species);
        this.category.set(spot.category);

        this.hazardRating.set(
          spot.hazard_rating || 'Not assessed'
        );

        this.editLoaded.set(true);
        this.busy.set(false);

        this.success.set(
          'Record loaded. You can now edit its details.'
        );

      },

      error: (error: HttpErrorResponse) => {

        this.busy.set(false);
        this.editLoaded.set(false);

        this.error.set(
          this.getErrorMessage(error)
        );

      }

    });

  }

  // ========================================
  // POST / PUT - SAVE SPOT
  // ========================================

  saveSpot(event: Event): void {

    event.preventDefault();

    if (this.busy()) {
      return;
    }

    this.clearMessages();

    const id = this.spotId().trim();
    const name = this.title().trim();
    const species = this.plantSpecies().trim();
    const category = this.category().trim();
    const hazard = this.hazardRating().trim();

    // Validate required fields.

    if (!id || !name || !species || !category) {

      this.error.set(
        'Spot ID, title, scientific name and ' +
        'category are required.'
      );

      return;

    }

    if (
      id.length > 100 ||
      name.length > 200 ||
      species.length > 200 ||
      category.length > 100
    ) {

      this.error.set(
        'One or more fields are too long.'
      );

      return;

    }

    if (this.mode() === 'delete') {
      return;
    }

    if (this.mode() === 'edit' && !this.editLoaded()) {

      this.error.set(
        'Load the existing record before editing.'
      );

      return;

    }

    this.busy.set(true);

    // ======================================
    // POST - CREATE A NEW RECORD
    // ======================================

    if (this.mode() === 'create') {

      const latitude = Number(this.latitude());
      const longitude = Number(this.longitude());

      if (
        !this.latitude().trim() ||
        !this.longitude().trim() ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {

        this.busy.set(false);

        this.error.set(
          'Enter valid latitude and longitude values.'
        );

        return;

      }

      const newSpot: NewForagingSpot = {

        spot_id: id,
        title: name,
        plant_species: species,
        category: category,

        hazard_rating: hazard || 'Not assessed',

        location: {
          type: 'Point',
          coordinates: [
            longitude,
            latitude
          ]
        }

      };

      this.foragingService.createSpot(newSpot)
        .subscribe({

          next: (response) => {

            this.busy.set(false);

            this.success.set(
              `${response.spot_id} created successfully.`
            );

            this.spotsChanged.emit();

          },

          error: (error: HttpErrorResponse) => {

            this.busy.set(false);

            this.error.set(
              this.getErrorMessage(error)
            );

          }

        });

      return;

    }

    // ======================================
    // PUT - UPDATE AN EXISTING RECORD
    // ======================================

    const changes: SpotUpdate = {
      title: name,
      plant_species: species,
      category: category,
      hazard_rating: hazard || 'Not assessed'
    };

    this.foragingService.updateSpot(id, changes)
      .subscribe({

        next: (response) => {

          this.busy.set(false);

          this.success.set(
            `${response.spot_id} updated successfully.`
          );

          this.spotsChanged.emit();

        },

        error: (error: HttpErrorResponse) => {

          this.busy.set(false);

          this.error.set(
            this.getErrorMessage(error)
          );

        }

      });

  }

  // ========================================
  // DELETE - REMOVE EXISTING RECORD
  // ========================================

  deleteSpot(event: Event): void {

    event.preventDefault();

    if (this.busy() || this.mode() !== 'delete') {
      return;
    }

    this.clearMessages();

    const id = this.deleteSpotId().trim();
    const confirmation =
      this.deleteConfirmation().trim();

    if (!id) {

      this.error.set(
        'Enter the Spot ID you want to delete.'
      );

      return;

    }

    if (confirmation !== id) {

      this.error.set(
        'To confirm deletion, type the exact Spot ID.'
      );

      return;

    }

    this.busy.set(true);

    this.foragingService.deleteSpot(id)
      .subscribe({

        next: (response) => {

          this.busy.set(false);

          this.deleteSpotId.set('');
          this.deleteConfirmation.set('');

          this.success.set(
            `${response.spot_id} deleted successfully.`
          );

          this.spotsChanged.emit();

        },

        error: (error: HttpErrorResponse) => {

          this.busy.set(false);

          this.error.set(
            this.getErrorMessage(error)
          );

        }

      });

  }

}
