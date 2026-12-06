import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { SpotManager } from './spot-manager';

describe('Spot Manager', () => {
  let component: SpotManager;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpotManager],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(SpotManager);

    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates the component', () => {
    expect(component).toBeTruthy();
  });

  it('switches between CRUD modes', () => {
    component.setMode('edit');
    expect(component.mode()).toBe('edit');

    component.setMode('delete');
    expect(component.mode()).toBe('delete');

    component.setMode('create');
    expect(component.mode()).toBe('create');
  });

  it('rejects incomplete create forms', () => {
    component.saveSpot(new Event('submit'));

    expect(component.error()).toContain('required');
    http.expectNone('/spots');
  });

  it('rejects invalid GPS coordinates', () => {
    component.updateSpotId('CW2TEST');
    component.updateTitle('Fictional Spot');
    component.updatePlantSpecies('Corylus avellana');
    component.updateCategory('Trees and Nuts');
    component.updateLatitude('999');

    component.saveSpot(new Event('submit'));

    expect(component.error()).toContain('valid latitude');
    http.expectNone('/spots');
  });

  it('loads an existing spot before editing', () => {
    component.setMode('edit');
    component.updateSpotId('CW2TEST');

    component.loadSpotForEditing();

    const req = http.expectOne('/spots/CW2TEST');

    expect(req.request.method).toBe('GET');

    req.flush({
      data_status: 'synthetic_demo',
      spot: {
        spot_id: 'CW2TEST',
        title: 'Original Fictional Spot',
        plant_species: 'Corylus avellana',
        category: 'Trees and Nuts',
        hazard_rating: 'Not assessed'
      }
    });

    expect(component.editLoaded()).toBe(true);
    expect(component.title()).toBe('Original Fictional Spot');
  });

  it('requires matching deletion confirmation', () => {
    component.setMode('delete');
    component.updateDeleteSpotId('CW2TEST');
    component.updateDeleteConfirmation('WRONG');

    component.deleteSpot(new Event('submit'));

    expect(component.error()).toContain('exact Spot ID');
    http.expectNone('/spots/CW2TEST');
  });
});