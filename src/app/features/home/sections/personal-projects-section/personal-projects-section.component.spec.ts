import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonalProjectsSectionComponent } from './personal-projects-section.component';

describe('PersonalProjectsSectionComponent', () => {
  let component: PersonalProjectsSectionComponent;
  let fixture: ComponentFixture<PersonalProjectsSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PersonalProjectsSectionComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PersonalProjectsSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
