import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfilnaVlasnikComponent } from './profilna-vlasnik.component';

describe('ProfilnaVlasnikComponent', () => {
  let component: ProfilnaVlasnikComponent;
  let fixture: ComponentFixture<ProfilnaVlasnikComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfilnaVlasnikComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProfilnaVlasnikComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
