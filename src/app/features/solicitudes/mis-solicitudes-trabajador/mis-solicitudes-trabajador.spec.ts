import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MisSolicitudesTrabajador } from './mis-solicitudes-trabajador';

describe('MisSolicitudesTrabajador', () => {
  let component: MisSolicitudesTrabajador;
  let fixture: ComponentFixture<MisSolicitudesTrabajador>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisSolicitudesTrabajador],
    }).compileComponents();

    fixture = TestBed.createComponent(MisSolicitudesTrabajador);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
