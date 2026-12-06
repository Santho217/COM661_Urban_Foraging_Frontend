import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpotManager } from './spot-manager';

describe('SpotManager', () => {
  let component: SpotManager;
  let fixture: ComponentFixture<SpotManager>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpotManager],
    }).compileComponents();

    fixture = TestBed.createComponent(SpotManager);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
