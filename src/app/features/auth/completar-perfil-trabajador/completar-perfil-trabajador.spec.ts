import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompletarPerfilTrabajador } from './completar-perfil-trabajador';

describe('CompletarPerfilTrabajador', () => {
  let component: CompletarPerfilTrabajador;
  let fixture: ComponentFixture<CompletarPerfilTrabajador>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompletarPerfilTrabajador],
    }).compileComponents();

    fixture = TestBed.createComponent(CompletarPerfilTrabajador);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
