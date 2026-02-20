import { Component } from '@angular/core';
import { PresentationSectionComponent } from './sections/presentation-section/presentation-section.component';
import { TrajectorySectionComponent } from './sections/trajectory-section/trajectory-section.component';
import { PersonalProjectsSectionComponent } from './sections/personal-projects-section/personal-projects-section.component';
import { SkillsSectionComponent } from './sections/skills-section/skills-section.component';
import { ContactSectionComponent } from './sections/contact-section/contact-section.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    PresentationSectionComponent,
    TrajectorySectionComponent,
    PersonalProjectsSectionComponent,
    SkillsSectionComponent,
    ContactSectionComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {}
