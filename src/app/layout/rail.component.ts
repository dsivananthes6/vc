import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

interface RailItem {
  id: string;
  icon: string;
  label: string;
  route: string;
  badge?: number;
  isBot?: boolean;
}

@Component({
  selector: 'app-rail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="rail">
      <div class="rail-top">
        <button class="rail-hamburger" title="Menu">
          <span class="material-icons-round">menu</span>
        </button>
      </div>

      <div class="rail-items">
        @for (item of items; track item.id) {
          <button
            class="rail-item"
            [class.active]="activeId === item.id"
            [class.is-bot]="item.isBot"
            [title]="item.label"
            (click)="navigate.emit(item.id)"
          >
            <div class="rail-icon-wrap">
              <span class="material-icons-round">{{ item.icon }}</span>
              @if (item.badge && item.badge > 0) {
                <span class="rail-badge">{{ item.badge > 9 ? '9+' : item.badge }}</span>
              }
            </div>
            <span class="rail-label">{{ item.label }}</span>
            <div class="active-indicator"></div>
          </button>
        }
      </div>

      <div class="rail-bottom">
        <button class="rail-item" title="Settings">
          <div class="rail-icon-wrap">
            <span class="material-icons-round">settings</span>
          </div>
          <span class="rail-label">Settings</span>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .rail {
      width: var(--teams-rail-width);
      height: 100vh;
      background: var(--teams-rail-bg);
      display: flex;
      flex-direction: column;
      align-items: center;
      border-right: 1px solid var(--teams-border);
      padding: 8px 0;
      flex-shrink: 0;
      z-index: 100;
    }

    .rail-top {
      padding: 4px 0 12px;
    }

    .rail-hamburger {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--teams-radius-md);
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);

      &:hover {
        background: var(--teams-surface-hover);
        color: var(--teams-text-primary);
      }
    }

    .rail-items {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      overflow-y: auto;
      width: 100%;
      padding: 0 8px;
    }

    .rail-item {
      position: relative;
      width: 52px;
      height: 52px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border-radius: var(--teams-radius-md);
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);
      gap: 1px;

      &:hover {
        background: var(--teams-surface-hover);
        color: var(--teams-text-primary);
      }

      &.active {
        color: var(--teams-text-primary);
        background: var(--teams-surface-active);

        .active-indicator {
          opacity: 1;
          transform: scaleY(1);
        }
      }

      &.is-bot .rail-icon-wrap .material-icons-round {
        color: #E8A8FF;
      }

      &.is-bot.active .rail-icon-wrap .material-icons-round {
        color: #D580FF;
        filter: drop-shadow(0 0 6px rgba(213, 128, 255, 0.4));
      }
    }

    .rail-icon-wrap {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;

      .material-icons-round {
        font-size: 22px;
      }
    }

    .rail-badge {
      position: absolute;
      top: -6px;
      right: -8px;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      background: var(--teams-badge);
      color: white;
      font-size: 10px;
      font-weight: 700;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: badgePulse 2s ease-in-out infinite;
    }

    .rail-label {
      font-size: 10px;
      font-weight: 600;
      line-height: 1;
      max-width: 48px;
      text-align: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .active-indicator {
      position: absolute;
      left: -8px;
      top: 50%;
      transform: translateY(-50%) scaleY(0);
      width: 3px;
      height: 20px;
      background: var(--teams-primary);
      border-radius: 0 3px 3px 0;
      opacity: 0;
      transition: all var(--teams-transition-normal);
    }

    .rail-bottom {
      padding: 8px 0;
      border-top: 1px solid var(--teams-border);
      margin-top: 8px;
      width: calc(100% - 16px);
      display: flex;
      justify-content: center;
    }
  `]
})
export class RailComponent {
  @Input() activeId = 'chat';
  @Output() navigate = new EventEmitter<string>();

  items: RailItem[] = [
    { id: 'activity', icon: 'notifications', label: 'Activity', route: '/activity', badge: 4 },
    { id: 'chat', icon: 'chat', label: 'Chat', route: '/chat', badge: 9 },
    { id: 'teams', icon: 'groups', label: 'Teams', route: '/teams', badge: 3 },
    { id: 'calendar', icon: 'calendar_today', label: 'Calendar', route: '/calendar' },
    { id: 'apps', icon: 'apps', label: 'Apps', route: '/apps' },
    { id: 'genie', icon: 'auto_awesome', label: 'Genie', route: '/genie', isBot: true },
    { id: 'integrations', icon: 'extension', label: 'Integrations', route: '/integrations' }
  ];
}
