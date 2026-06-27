import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EspecialistasGuardados } from './especialistas-guardados';

describe('EspecialistasGuardados', () => {
  let component: EspecialistasGuardados;
  let fixture: ComponentFixture<EspecialistasGuardados>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EspecialistasGuardados],
    }).compileComponents();

    fixture = TestBed.createComponent(EspecialistasGuardados);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
