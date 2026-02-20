import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  QueryList,
  ViewChildren
} from '@angular/core';
import { NgScrollbar } from 'ngx-scrollbar';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements AfterViewInit, OnDestroy {
  @Input() scrollbar: NgScrollbar | null = null;
  @ViewChildren('navButton', { read: ElementRef })
  private navButtons!: QueryList<ElementRef<HTMLButtonElement>>;

  activeSectionId = 'presentation-section';
  isScrolling = false;
  indicatorLeft = 0;
  indicatorWidth = 0;

  private isBrowser = typeof window !== 'undefined';
  private observer: IntersectionObserver | null = null;
  private resizeHandler = () => this.updateIndicator();
  private ignoreObserverUntil = 0;

  readonly navItems = [
    { label: 'Inicio', sectionId: 'presentation-section' },
    { label: 'Trajetoria', sectionId: 'trajectory-section' },
    { label: 'Projetos', sectionId: 'projects-section' },
    { label: 'Habilidades', sectionId: 'skills-section' },
    { label: 'Contato', sectionId: 'contact-section' }
  ];

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }

    this.navButtons.changes.subscribe(() => this.updateIndicator());
    window.addEventListener('resize', this.resizeHandler, { passive: true });

    this.waitForScrollbarViewport();
    this.updateIndicator();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = null;
    window.removeEventListener('resize', this.resizeHandler);
  }

  async scrollToSection(sectionId: string): Promise<void> {
    const section = document.getElementById(sectionId);
    if (!section) {
      return;
    }

    this.isScrolling = true;
    this.ignoreObserverUntil = performance.now() + 800;

    this.setActiveSection(sectionId);

    if (this.scrollbar) {
      await this.scrollbar.scrollToElement(section, { duration: 520 });
    } else {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    this.isScrolling = false;
    this.ignoreObserverUntil = performance.now() + 180;
  }

  private waitForScrollbarViewport(attempt = 0): void {
    const rootElement = this.scrollbar?.viewport?.nativeElement;
    if (rootElement) {
      this.initSectionObserver(rootElement);
      return;
    }

    if (attempt >= 30) {
      this.initSectionObserver(null);
      return;
    }

    requestAnimationFrame(() => this.waitForScrollbarViewport(attempt + 1));
  }

  private initSectionObserver(root: Element | null): void {
    this.observer?.disconnect();

    this.observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        const visibleId = visibleEntry?.target.id;
        if (!visibleId) {
          return;
        }

        if (this.isScrolling || performance.now() < this.ignoreObserverUntil) {
          return;
        }

        this.setActiveSection(visibleId);
      },
      {
        root,
        threshold: [0.2, 0.35, 0.5, 0.65],
        rootMargin: '-100px 0px -35% 0px'
      }
    );

    for (const item of this.navItems) {
      const section = document.getElementById(item.sectionId);
      if (section) {
        this.observer.observe(section);
      }
    }
  }

  private setActiveSection(sectionId: string): void {
    if (this.activeSectionId === sectionId) {
      return;
    }

    this.activeSectionId = sectionId;
    this.updateIndicator();
  }

  private updateIndicator(): void {
    if (!this.navButtons || this.navButtons.length === 0) {
      return;
    }

    const activeButton = this.navButtons.find(
      (buttonRef) => buttonRef.nativeElement.dataset['sectionId'] === this.activeSectionId
    )?.nativeElement;

    if (!activeButton) {
      this.indicatorWidth = 0;
      return;
    }

    this.indicatorLeft = activeButton.offsetLeft;
    this.indicatorWidth = activeButton.offsetWidth;
  }
}
