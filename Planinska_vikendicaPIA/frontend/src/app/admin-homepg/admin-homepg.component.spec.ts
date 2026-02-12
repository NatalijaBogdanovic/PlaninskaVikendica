import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminHomepgComponent } from './admin-homepg.component';

describe('AdminHomepgComponent', () => {
  let component: AdminHomepgComponent;
  let fixture: ComponentFixture<AdminHomepgComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminHomepgComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminHomepgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
