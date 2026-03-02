import {
  Component,
  OnInit,
  AfterViewInit,
  ElementRef,
  ViewChildren,
  QueryList
} from '@angular/core';

type TrajectoryMode = 'professional' | 'academic';

type Experience = {
  title: string;
  date: string;
  description: string[];
};

type TrajectoryData = Record<TrajectoryMode, Experience[]>;



@Component({
  selector: 'app-trajectory-section',
  standalone: true,
  imports: [],
  templateUrl: './trajectory-section.component.html',
  styleUrl: './trajectory-section.component.scss'
})
export class TrajectorySectionComponent implements OnInit, AfterViewInit  {
  ngAfterViewInit(): void {
    this.initObserver();
  }
  activeMode: TrajectoryMode = 'professional';
  isLoading = true;
  hasError = false;

  private trajectoryData: TrajectoryData = {
    professional: [],
    academic: []
  };

  get activeExperiences(): Experience[] {
    return this.trajectoryData[this.activeMode];
  }

  async ngOnInit(): Promise<void> {
    await this.loadTrajectoryData();
  }

  setMode(mode: TrajectoryMode): void {
    this.activeMode = mode;
  }

  private async loadTrajectoryData(): Promise<void> {
    this.isLoading = true;
    this.hasError = false;

    try {
      const response = await fetch('assets/data/trajectory-experiences.json');
      if (!response.ok) {
        throw new Error('Failed to load trajectory data.');
      }

      const jsonData: unknown = await response.json();
      this.trajectoryData = this.mapTrajectoryData(jsonData);
    } catch {
      this.hasError = true;
      this.trajectoryData = { professional: [], academic: [] };
    } finally {
      this.isLoading = false;
    }
  }

  private mapTrajectoryData(jsonData: unknown): TrajectoryData {
    if (!this.isRecord(jsonData)) {
      return { professional: [], academic: [] };
    }

    return {
      professional: this.mapExperiences(jsonData['professional']),
      academic: this.mapExperiences(jsonData['academic'])
    };
  }

  private mapExperiences(value: unknown): Experience[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((item): item is Record<string, unknown> => this.isRecord(item))
      .map((item) => ({
        title: this.asString(item['title']),
        date: this.asString(item['date']),
        description: this.asDescriptionLines(item['description'])
      }))
      .filter(
        (item) =>
          item.title.length > 0 &&
          item.date.length > 0 &&
          item.description.length > 0
      );
  }
  private asDescriptionLines(value: unknown): string[] {
    if (Array.isArray(value)) {
      return value
        .filter((line): line is string => typeof line === 'string')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length > 0 ? [trimmed] : [];
    }

    return [];
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private asString(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
  }

  @ViewChildren('card') cards!: QueryList<ElementRef>;

  private observer?: IntersectionObserver;

  private initObserver(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('trajectory__card--visible');
            this.observer?.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.2
      }
    );

    this.cards.changes.subscribe(() => {
      this.observeCards();
    });

    this.observeCards();
  }

  private observeCards(): void {
    this.cards.forEach((card) => {
      this.observer?.observe(card.nativeElement);
    });
  }

  
}
