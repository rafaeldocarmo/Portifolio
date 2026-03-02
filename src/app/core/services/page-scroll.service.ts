import { Injectable } from '@angular/core';
import { NgScrollbar } from 'ngx-scrollbar';

@Injectable({ providedIn: 'root' })
export class PageScrollService {
  private scrollbar: NgScrollbar | null = null;

  setScrollbar(scrollbar: NgScrollbar | null): void {
    this.scrollbar = scrollbar;
  }

  async scrollToSection(sectionId: string, duration = 520): Promise<void> {
    const section = document.getElementById(sectionId);
    if (!section) {
      return;
    }

    if (this.scrollbar) {
      await this.scrollbar.scrollToElement(section, { duration });
      return;
    }

    section.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}
