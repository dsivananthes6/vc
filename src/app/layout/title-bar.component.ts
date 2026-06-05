import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-title-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <header class="title-bar">
      <div class="title-left">
        <div class="title-logo">
          <span class="material-icons-round">grid_view</span>
        </div>
        <span class="title-text">Microsoft Teams</span>
      </div>

      <div class="title-search">
        <div class="search-box" [class.focused]="searchFocused">
          <span class="material-icons-round search-icon">search</span>
          <input
            type="text"
            placeholder="Search"
            [(ngModel)]="searchQuery"
            (focus)="searchFocused = true"
            (blur)="searchFocused = false"
            (input)="onSearch.emit(searchQuery)"
          />
          @if (searchQuery) {
            <button class="search-clear" (click)="searchQuery = ''; onSearch.emit('')">
              <span class="material-icons-round">close</span>
            </button>
          }
        </div>
      </div>

      <div class="title-actions">
        <button class="title-btn" title="Chat with Copilot">
          <span class="material-icons-round">smart_toy</span>
        </button>
        <button class="title-btn" title="Notifications">
          <span class="material-icons-round">notifications_none</span>
        </button>
        <button class="title-btn" title="Settings">
          <span class="material-icons-round">settings</span>
        </button>
        <div class="user-avatar" [title]="userName">
          <span>{{ userEmoji }}</span>
          <div class="status-dot online"></div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .title-bar {
      height: 48px;
      background: var(--teams-header-bg);
      border-bottom: 1px solid var(--teams-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      -webkit-app-region: drag;
      flex-shrink: 0;
      z-index: 99;
    }

    .title-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 180px;
    }

    .title-logo .material-icons-round {
      font-size: 20px;
      color: var(--teams-primary);
    }

    .title-text {
      font-size: 13px;
      font-weight: 600;
      color: var(--teams-text-secondary);
      user-select: none;
    }

    .title-search {
      flex: 1;
      max-width: 520px;
      display: flex;
      justify-content: center;
      -webkit-app-region: no-drag;
    }

    .search-box {
      display: flex;
      align-items: center;
      background: var(--teams-input-bg);
      border: 1px solid transparent;
      border-radius: var(--teams-radius-sm);
      padding: 0 12px;
      height: 32px;
      width: 100%;
      transition: all var(--teams-transition-fast);

      &:hover {
        background: var(--teams-surface-hover);
      }

      &.focused {
        background: var(--teams-surface);
        border-color: var(--teams-primary);
        box-shadow: 0 0 0 1px var(--teams-primary);
      }
    }

    .search-icon {
      font-size: 18px;
      color: var(--teams-text-tertiary);
      margin-right: 8px;
    }

    .search-box input {
      flex: 1;
      height: 100%;
      color: var(--teams-text-primary);

      &::placeholder {
        color: var(--teams-text-tertiary);
      }
    }

    .search-clear {
      display: flex;
      align-items: center;
      padding: 2px;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-tertiary);

      .material-icons-round {
        font-size: 16px;
      }

      &:hover {
        background: var(--teams-surface-hover);
        color: var(--teams-text-primary);
      }
    }

    .title-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      min-width: 180px;
      justify-content: flex-end;
      -webkit-app-region: no-drag;
    }

    .title-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);

      .material-icons-round {
        font-size: 20px;
      }

      &:hover {
        background: var(--teams-surface-hover);
        color: var(--teams-text-primary);
      }
    }

    .user-avatar {
      position: relative;
      width: 32px;
      height: 32px;
      border-radius: var(--teams-radius-full);
      background: var(--teams-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      cursor: pointer;
      margin-left: 8px;
    }

    .status-dot {
      position: absolute;
      bottom: -1px;
      right: -1px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 2px solid var(--teams-header-bg);

      &.online { background: var(--teams-online); }
      &.away { background: var(--teams-away); }
      &.busy { background: var(--teams-busy); }
    }
  `]
})
export class TitleBarComponent {
  @Input() userName = 'You';
  @Input() userEmoji = '😊';
  @Output() onSearch = new EventEmitter<string>();

  searchQuery = '';
  searchFocused = false;
}
