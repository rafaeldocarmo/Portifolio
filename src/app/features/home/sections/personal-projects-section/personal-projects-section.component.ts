import { Component, OnInit } from '@angular/core';

type ProjectMode = 'professional' | 'personal' | 'academic';

type ProjectItem = {
  title: string;
  image: string;
  description: string;
  technologies: string[];
  githubUrl: string | null;
  liveUrl: string  | null;
};

type ProjectsData = Record<ProjectMode, ProjectItem[]>;

@Component({
  selector: 'app-personal-projects-section',
  standalone: true,
  imports: [],
  templateUrl: './personal-projects-section.component.html',
  styleUrl: './personal-projects-section.component.scss'
})
export class PersonalProjectsSectionComponent implements OnInit {
  activeMode: ProjectMode = 'professional';
  isLoading = true;
  hasError = false;
  private readonly assetsVersion = Date.now();

  private projectsData: ProjectsData = {
    professional: [],
    personal: [],
    academic: []
  };

  get activeProjects(): ProjectItem[] {
    return this.projectsData[this.activeMode];
  }

  async ngOnInit(): Promise<void> {
    await this.loadProjects();
  }

  setMode(mode: ProjectMode): void {
    this.activeMode = mode;
  }

  private async loadProjects(): Promise<void> {
    this.isLoading = true;
    this.hasError = false;

    try {
      const response = await fetch(`assets/data/projects.json?v=${Date.now()}`, {
        cache: 'no-store'
      });
      if (!response.ok) {
        throw new Error('Failed to load projects');
      }

      const jsonData: unknown = await response.json();
      this.projectsData = this.mapProjectsData(jsonData);
    } catch {
      this.hasError = true;
      this.projectsData = { professional: [], personal: [], academic: [] };
    } finally {
      this.isLoading = false;
    }
  }

  private mapProjectsData(data: unknown): ProjectsData {
    if (!this.isRecord(data)) {
      return { professional: [], personal: [], academic: [] };
    }

    return {
      professional: this.mapProjectList(data['professional']),
      personal: this.mapProjectList(data['personal']),
      academic: this.mapProjectList(data['academic'])
    };
  }

  private mapProjectList(value: unknown): ProjectItem[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((item): item is Record<string, unknown> => this.isRecord(item))
      .map((item) => ({
        title: this.asString(item['title']),
        image: this.normalizeImagePath(this.asString(item['image'])),
        description: this.asString(item['description']),
        technologies: this.asStringArray(item['technologies']),
        githubUrl: this.asString(item['githubUrl']),
        liveUrl: this.asString(item['liveUrl'])
      }))
      .filter(
        (item) =>
          item.title.length > 0 &&
          item.image.length > 0 &&
          item.description.length > 0 &&
          item.technologies.length > 0 &&
          item.githubUrl.length >= 0 &&
          item.liveUrl.length >= 0
      );
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private asString(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
  }

  private asStringArray(value: unknown): string[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  private normalizeImagePath(path: string): string {
    const normalizedPath = path.startsWith('/assets/') ? path.slice(1) : path;
    if (!normalizedPath.startsWith('assets/')) {
      return normalizedPath;
    }

    return normalizedPath.includes('?')
      ? `${normalizedPath}&v=${this.assetsVersion}`
      : `${normalizedPath}?v=${this.assetsVersion}`;
  }
}
