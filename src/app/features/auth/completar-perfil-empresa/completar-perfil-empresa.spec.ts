import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompletarPerfilEmpresa } from './completar-perfil-empresa';

describe('CompletarPerfilEmpresa', () => {
  let component: CompletarPerfilEmpresa;
  let fixture: ComponentFixture<CompletarPerfilEmpresa>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompletarPerfilEmpresa],
    }).compileComponents();

    fixture = TestBed.createComponent(CompletarPerfilEmpresa);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
