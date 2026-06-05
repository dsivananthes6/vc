import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { TitleBarComponent } from './title-bar.component';
import { RailComponent } from './rail.component';
import { MockDataService } from '../core/mock-data.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, TitleBarComponent, RailComponent],
  template: `
    <div class="main-layout">
      <!-- Title bar at the top -->
      <app-title-bar
        [userName]="currentUser.name"
        [userEmoji]="currentUser.avatar"
        (onSearch)="handleSearch($event)"
      />

      <div class="layout-body">
        <!-- Vertical icon rail on the left -->
        <app-rail
          [activeId]="activeRailId"
          (navigate)="handleNavigation($event)"
        />

        <!-- Feature Content Area -->
        <main class="content-area">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .main-layout {
      display: flex;
      flex-direction: column;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      background: var(--teams-bg);
    }

    .layout-body {
      display: flex;
      flex: 1;
      height: calc(100vh - 48px);
      width: 100%;
      overflow: hidden;
    }

    .content-area {
      flex: 1;
      height: 100%;
      overflow: hidden;
      position: relative;
    }
  `]
})
export class MainLayoutComponent {
  currentUser;
  activeRailId = 'chat';

  constructor(
    private data: MockDataService,
    private router: Router
  ) {
    this.currentUser = this.data.currentUser;
  }

  ngOnInit() {
    // Determine active rail based on URL route
    this.updateActiveRail(this.router.url);
    this.router.events.subscribe(() => {
      this.updateActiveRail(this.router.url);
    });
  }

  handleNavigation(id: string) {
    this.activeRailId = id;
    this.router.navigate([`/${id}`]);
  }

  updateActiveRail(url: string) {
    if (url.includes('/chat')) this.activeRailId = 'chat';
    else if (url.includes('/teams')) this.activeRailId = 'teams';
    else if (url.includes('/calendar')) this.activeRailId = 'calendar';
    else if (url.includes('/apps')) this.activeRailId = 'apps';
    else if (url.includes('/genie')) this.activeRailId = 'genie';
    else if (url.includes('/integrations')) this.activeRailId = 'integrations';
    else this.activeRailId = 'chat'; // Default fallback
  }

  handleSearch(query: string) {
    console.log('Main Search:', query);
    // Custom logic could be added here to filter global chat, etc.
  }
}
