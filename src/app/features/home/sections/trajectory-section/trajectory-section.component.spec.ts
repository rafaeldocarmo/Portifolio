import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrajectorySectionComponent } from './trajectory-section.component';

describe('TrajectorySectionComponent', () => {
  let component: TrajectorySectionComponent;
  let fixture: ComponentFixture<TrajectorySectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrajectorySectionComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TrajectorySectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
