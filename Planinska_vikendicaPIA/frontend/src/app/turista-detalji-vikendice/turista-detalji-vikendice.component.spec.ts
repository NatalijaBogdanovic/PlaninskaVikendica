import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TuristaDetaljiVikendiceComponent } from './turista-detalji-vikendice.component';

describe('TuristaDetaljiVikendiceComponent', () => {
  let component: TuristaDetaljiVikendiceComponent;
  let fixture: ComponentFixture<TuristaDetaljiVikendiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TuristaDetaljiVikendiceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TuristaDetaljiVikendiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
