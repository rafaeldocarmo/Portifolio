import { animate, query, stagger, style, transition, trigger } from '@angular/animations';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';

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
  styleUrl: './skills-section.component.scss',
  animations: [
    trigger('skillsListAnimation', [
      transition('* => *', [
        query(
          '.skill-card',
          [
            style({
              opacity: 0,
              transform: 'translateY(12px)',
              visibility: 'hidden',
              pointerEvents: 'none'
            }),
            stagger('500ms', [
              animate('0ms', style({ visibility: 'visible' })),
              animate(
                '500ms cubic-bezier(0.16, 1, 0.3, 1)',
                style({
                  opacity: 1,
                  transform: 'translateY(0)',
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
export class SkillsSectionComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('skillsSection') skillsSection?: ElementRef<HTMLElement>;

  skills: SkillItem[] = [];
  isLoading = true;
  hasError = false;
  skillsAnimationKey = 'skills-init';
  isAnimationSettled = false;
  private sectionObserver?: IntersectionObserver;
  private hasEnteredView = false;
  private pendingAnimation = false;
  private animationRun = 0;

  async ngOnInit(): Promise<void> {
    await this.loadSkills();
    if (this.hasEnteredView) {
      this.queueSkillsAnimation();
    }
  }

  ngAfterViewInit(): void {
    this.observeSectionVisibility();
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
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
      if (this.hasEnteredView && this.pendingAnimation) {
        this.queueSkillsAnimation();
      }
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

  private observeSectionVisibility(): void {
    const sectionElement = this.skillsSection?.nativeElement;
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
    this.sectionObserver?.disconnect();
    this.queueSkillsAnimation();
  }

  private queueSkillsAnimation(): void {
    if (!this.hasEnteredView) {
      return;
    }

    if (this.isLoading || this.hasError || this.skills.length === 0) {
      this.pendingAnimation = true;
      return;
    }

    this.pendingAnimation = false;

    if (typeof window === 'undefined') {
      this.runSkillsAnimation();
      return;
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        this.runSkillsAnimation();
      });
    });
  }

  private runSkillsAnimation(): void {
    this.isAnimationSettled = false;
    this.skillsAnimationKey = `skills-${++this.animationRun}`;
  }

  onSkillsAnimationDone(): void {
    this.isAnimationSettled = true;
  }
}
