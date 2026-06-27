import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LandingPublic } from './landing-public';

describe('LandingPublic', () => {
  let component: LandingPublic;
  let fixture: ComponentFixture<LandingPublic>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingPublic],
    }).compileComponents();

    fixture = TestBed.createComponent(LandingPublic);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
