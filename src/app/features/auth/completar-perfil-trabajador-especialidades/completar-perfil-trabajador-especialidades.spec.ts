import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompletarPerfilTrabajadorEspecialidades } from './completar-perfil-trabajador-especialidades';

describe('CompletarPerfilTrabajadorEspecialidades', () => {
  let component: CompletarPerfilTrabajadorEspecialidades;
  let fixture: ComponentFixture<CompletarPerfilTrabajadorEspecialidades>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompletarPerfilTrabajadorEspecialidades],
    }).compileComponents();

    fixture = TestBed.createComponent(CompletarPerfilTrabajadorEspecialidades);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
