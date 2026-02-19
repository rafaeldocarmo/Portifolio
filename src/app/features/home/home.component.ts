import { Component } from '@angular/core';
import { PresentationSectionComponent } from './sections/presentation-section/presentation-section.component';
import { TrajectorySectionComponent } from './sections/trajectory-section/trajectory-section.component';
import { PersonalProjectsSectionComponent } from './sections/personal-projects-section/personal-projects-section.component';
import { ProfessionalProjectsSectionComponent } from './sections/professional-projects-section/professional-projects-section.component';
import { ContactSectionComponent } from './sections/contact-section/contact-section.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    PresentationSectionComponent,
    TrajectorySectionComponent,
    PersonalProjectsSectionComponent,
    ProfessionalProjectsSectionComponent,
    ContactSectionComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {}
