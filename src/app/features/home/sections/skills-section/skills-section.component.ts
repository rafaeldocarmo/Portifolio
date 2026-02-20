import { Component, OnInit } from '@angular/core';

type SkillItem = {
  icon: string;
  name: string;
  experience: string;
};

type SkillsData = {
  skills: SkillItem[];
};

@Component({
  selector: 'app-skills-section',
  standalone: true,
  imports: [],
  templateUrl: './skills-section.component.html',
  styleUrl: './skills-section.component.scss'
})
export class SkillsSectionComponent implements OnInit {
  skills: SkillItem[] = [];
  isLoading = true;
  hasError = false;

  async ngOnInit(): Promise<void> {
    await this.loadSkills();
  }

  private async loadSkills(): Promise<void> {
    this.isLoading = true;
    this.hasError = false;

    try {
      const response = await fetch('assets/data/skills.json');
      if (!response.ok) {
        throw new Error('Failed to load skills');
      }

      const data: unknown = await response.json();
      this.skills = this.mapSkills(data);
    } catch {
      this.hasError = true;
      this.skills = [];
    } finally {
      this.isLoading = false;
    }
  }

  private mapSkills(data: unknown): SkillItem[] {
    if (!this.isRecord(data)) {
      return [];
    }

    const rawSkills = data['skills'];
    if (!Array.isArray(rawSkills)) {
      return [];
    }

    return rawSkills
      .filter((item): item is Record<string, unknown> => this.isRecord(item))
      .map((item) => ({
        icon: this.asString(item['icon']),
        name: this.asString(item['name']),
        experience: this.asString(item['experience'])
      }))
      .filter((item) => item.icon.length > 0 && item.name.length > 0 && item.experience.length > 0);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private asString(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
  }
}
