import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';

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
  styleUrl: './personal-projects-section.component.scss',
  animations: [
    trigger('projectsCardsAnimation', [
      transition('* => *', [
        query(
          '.project-card',
          [
            style({
              opacity: 0,
              transform: 'translateX(100vw)',
              visibility: 'hidden',
              pointerEvents: 'none'
            }),
            stagger('90ms', [
              animate('0ms', style({ visibility: 'visible' })),
              animate(
                '1100ms cubic-bezier(0.16, 1, 0.3, 1)',
                style({
                  opacity: 1,
                  transform: 'translateX(0)',
                  visibility: 'visible',
                  pointerEvents: 'auto'
                })
              )
            ])
          ],
          { optional: true }
        )
      ])
    ])
  ]
})
export class PersonalProjectsSectionComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('projectsSection') projectsSection?: ElementRef<HTMLElement>;

  activeMode: ProjectMode = 'professional';
  isLoading = true;
  hasError = false;
  isSectionInView = false;
  projectsAnimationKey = 'projects-init';
  isAnimationSettled = false;
  private readonly assetsVersion = Date.now();
  private sectionObserver?: IntersectionObserver;
  private hasEnteredView = false;
  private pendingAnimation = false;
  private animationRun = 0;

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
    if (this.hasEnteredView) {
      this.queueProjectsAnimation();
    }
  }

  ngAfterViewInit(): void {
    this.observeSectionVisibility();
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
  }

  setMode(mode: ProjectMode): void {
    this.activeMode = mode;
    if (this.hasEnteredView) {
      this.queueProjectsAnimation();
    }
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
      if (this.hasEnteredView && this.pendingAnimation) {
        this.queueProjectsAnimation();
      }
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

  private observeSectionVisibility(): void {
    const sectionElement = this.projectsSection?.nativeElement;
    if (!sectionElement) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      this.onSectionEnteredView();
      return;
    }

    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === sectionElement && entry.isIntersecting) {
            this.onSectionEnteredView();
          }
        });
      },
      { threshold: 0.25 }
    );

    this.sectionObserver.observe(sectionElement);
  }

  private onSectionEnteredView(): void {
    if (this.hasEnteredView) {
      return;
    }

    this.hasEnteredView = true;
    this.isSectionInView = true;
    this.sectionObserver?.disconnect();
    this.queueProjectsAnimation();
  }

  private queueProjectsAnimation(): void {
    if (!this.hasEnteredView) {
      return;
    }

    if (this.isLoading || this.hasError || this.activeProjects.length === 0) {
      this.pendingAnimation = true;
      return;
    }

    this.pendingAnimation = false;

    if (typeof window === 'undefined') {
      this.runProjectsAnimation();
      return;
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        this.runProjectsAnimation();
      });
    });
  }

  private runProjectsAnimation(): void {
    this.isAnimationSettled = false;
    this.projectsAnimationKey = `projects-${this.activeMode}-${++this.animationRun}`;
  }

  onProjectsAnimationDone(): void {
    this.isAnimationSettled = true;
  }
}
