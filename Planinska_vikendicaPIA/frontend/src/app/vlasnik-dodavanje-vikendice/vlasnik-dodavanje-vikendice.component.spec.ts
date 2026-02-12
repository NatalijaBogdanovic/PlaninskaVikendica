import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VlasnikDodavanjeVikendiceComponent } from './vlasnik-dodavanje-vikendice.component';

describe('VlasnikDodavanjeVikendiceComponent', () => {
  let component: VlasnikDodavanjeVikendiceComponent;
  let fixture: ComponentFixture<VlasnikDodavanjeVikendiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VlasnikDodavanjeVikendiceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VlasnikDodavanjeVikendiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
