import { AfterViewInit, Component, OnDestroy, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgScrollbar } from 'ngx-scrollbar';
import { HeaderComponent } from './core/layout/header/header.component';
import { FooterComponent } from './core/layout/footer/footer.component';
import { PageScrollService } from './core/services/page-scroll.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NgScrollbar, HeaderComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('pageScrollbar') pageScrollbar?: NgScrollbar;

  constructor(private readonly pageScrollService: PageScrollService) {}

  ngAfterViewInit(): void {
    this.pageScrollService.setScrollbar(this.pageScrollbar ?? null);
  }

  ngOnDestroy(): void {
    this.pageScrollService.setScrollbar(null);
  }
}
