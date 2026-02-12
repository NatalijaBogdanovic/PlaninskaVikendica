import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VlasnikUredjivanjeVikendiceComponent } from './vlasnik-uredjivanje-vikendice.component';

describe('VlasnikUredjivanjeVikendiceComponent', () => {
  let component: VlasnikUredjivanjeVikendiceComponent;
  let fixture: ComponentFixture<VlasnikUredjivanjeVikendiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VlasnikUredjivanjeVikendiceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VlasnikUredjivanjeVikendiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
