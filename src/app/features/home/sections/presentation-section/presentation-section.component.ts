import { Component, OnDestroy, OnInit } from '@angular/core';
import { PageScrollService } from '../../../../core/services/page-scroll.service';

@Component({
  selector: 'app-presentation-section',
  standalone: true,
  imports: [],
  templateUrl: './presentation-section.component.html',
  styleUrl: './presentation-section.component.scss'
})
export class PresentationSectionComponent implements OnInit, OnDestroy {
  constructor(private readonly pageScrollService: PageScrollService) {}

  private readonly greetingFullText = 'Olá, meu nome é Rafael Martinez.';
  private readonly bioFullText =
    'Sou Desenvolvedor Front-end com experiência em React, JavaScript e TypeScript, focado na construção de aplicações web escaláveis, performáticas e bem estruturadas. Atuo na integração com APIs REST e colaboração com times multidisciplinares, priorizando qualidade de código e boas práticas.';

  greetingText = '';
  bioText = '';

  private timerId: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;

  ngOnInit(): void {
    this.typeText(this.greetingFullText, (value) => {
      this.greetingText = value;
    }, 58, () => {
      this.delay(260, () => {
        this.typeText(this.bioFullText, (value) => {
          this.bioText = value;
        }, 24);
      });
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private typeText(
    fullText: string,
    onUpdate: (value: string) => void,
    speedMs: number,
    onComplete?: () => void
  ): void {
    let index = 0;

    const step = () => {
      if (this.destroyed) {
        return;
      }

      index += 1;
      onUpdate(fullText.slice(0, index));

      if (index < fullText.length) {
        this.timerId = setTimeout(step, speedMs);
      } else if (onComplete) {
        onComplete();
      }
    };

    step();
  }

  private delay(ms: number, callback: () => void): void {
    this.timerId = setTimeout(() => {
      if (!this.destroyed) {
        callback();
      }
    }, ms);
  }

  async scrollToTrajectory(): Promise<void> {
    await this.pageScrollService.scrollToSection('trajectory-section');
  }
}
