import { TestBed } from '@angular/core/testing';
import { Foraging } from './foraging';

describe('Foraging', () => {
  let service: Foraging;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Foraging);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
