import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { Foraging } from './foraging';

describe('Foraging API Service', () => {
  let service: Foraging;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(Foraging);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates the service', () => {
    expect(service).toBeTruthy();
  });

  it('gets plant records', () => {
    service.getSpots().subscribe(response => {
      expect(response.count).toBe(0);
    });

    const req = http.expectOne('/spots');

    expect(req.request.method).toBe('GET');

    req.flush({
      count: 0,
      data_status: 'synthetic_demo',
      spots: []
    });
  });

  it('sends JWT when creating a record', () => {
    service.setAccessToken('test-token');

    service.createSpot({
      spot_id: 'CW2TEST',
      title: 'Fictional Test',
      plant_species: 'Corylus avellana',
      category: 'Trees and Nuts',
      location: {
        type: 'Point',
        coordinates: [-0.1278, 51.5074]
      }
    }).subscribe();

    const req = http.expectOne('/spots');

    expect(req.request.method).toBe('POST');
    expect(
      req.request.headers.get('Authorization')
    ).toBe('Bearer test-token');

    req.flush({
      message: 'Created',
      spot_id: 'CW2TEST'
    });
  });

  it('sends JWT when updating a record', () => {
    service.setAccessToken('test-token');

    service.updateSpot('CW2TEST', {
      title: 'Updated Fictional Test'
    }).subscribe();

    const req = http.expectOne('/spots/CW2TEST');

    expect(req.request.method).toBe('PUT');
    expect(
      req.request.headers.get('Authorization')
    ).toBe('Bearer test-token');

    req.flush({
      message: 'Updated',
      spot_id: 'CW2TEST'
    });
  });

  it('sends JWT when deleting a record', () => {
    service.setAccessToken('test-token');

    service.deleteSpot('CW2TEST').subscribe();

    const req = http.expectOne('/spots/CW2TEST');

    expect(req.request.method).toBe('DELETE');
    expect(
      req.request.headers.get('Authorization')
    ).toBe('Bearer test-token');

    req.flush({
      message: 'Deleted',
      spot_id: 'CW2TEST'
    });
  });
});