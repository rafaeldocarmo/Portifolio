import { animate, state, style, transition, trigger } from '@angular/animations';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'app-contact-section',
  standalone: true,
  imports: [],
  templateUrl: './contact-section.component.html',
  styleUrl: './contact-section.component.scss',
  animations: [
    trigger('contactCardAnimation', [
      state(
        'hidden',
        style({
          opacity: 0,
          transform: 'translateY(100vh)',
          visibility: 'hidden',
          pointerEvents: 'none'
        })
      ),
      state(
        'visible',
        style({
          opacity: 1,
          transform: 'translateY(0)',
          visibility: 'visible',
          pointerEvents: 'auto'
        })
      ),
      transition('hidden => visible', [
        style({
          opacity: 0,
          transform: 'translateY(100vh)',
          visibility: 'hidden',
          pointerEvents: 'none'
        }),
        animate('0ms', style({ visibility: 'visible' })),
        animate(
          '1100ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({
            opacity: 1,
            transform: 'translateY(0)',
            visibility: 'visible',
            pointerEvents: 'auto'
          })
        )
      ])
    ])
  ]
})
export class ContactSectionComponent implements AfterViewInit, OnDestroy {
  @ViewChild('contactSection') contactSection?: ElementRef<HTMLElement>;

  cardAnimationState: 'hidden' | 'visible' = 'hidden';

  private sectionObserver?: IntersectionObserver;
  private hasEnteredView = false;

  ngAfterViewInit(): void {
    this.observeSectionVisibility();
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
  }

  private observeSectionVisibility(): void {
    const sectionElement = this.contactSection?.nativeElement;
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

    if (typeof window === 'undefined') {
      this.cardAnimationState = 'visible';
      return;
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        this.cardAnimationState = 'visible';
      });
    });
  }
}
