import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiPortafolio } from './mi-portafolio';

describe('MiPortafolio', () => {
  let component: MiPortafolio;
  let fixture: ComponentFixture<MiPortafolio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiPortafolio],
    }).compileComponents();

    fixture = TestBed.createComponent(MiPortafolio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
