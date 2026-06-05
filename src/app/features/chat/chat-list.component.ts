import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Conversation, User } from '../../core/models';
import { MockDataService } from '../../core/mock-data.service';
import { RelativeTimePipe, TruncatePipe } from '../../shared/pipes';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RelativeTimePipe, TruncatePipe],
  template: `
    <div class="chat-list-container">
      <div class="chat-list-header">
        <h2>Chat</h2>
        <div class="header-actions">
          <button class="icon-btn" title="Filter">
            <span class="material-icons-round">filter_list</span>
          </button>
          <button class="icon-btn" title="New chat">
            <span class="material-icons-round">edit</span>
          </button>
        </div>
      </div>

      <div class="chat-list-search">
        <div class="search-mini">
          <span class="material-icons-round">search</span>
          <input type="text" placeholder="Search chats" [(ngModel)]="filterText" (input)="onFilter()" />
        </div>
      </div>

      <div class="chat-list-tabs">
        <button class="tab" [class.active]="activeTab === 'recent'" (click)="activeTab = 'recent'">Recent</button>
        <button class="tab" [class.active]="activeTab === 'groups'" (click)="activeTab = 'groups'">Groups</button>
        <button class="tab" [class.active]="activeTab === 'contacts'" (click)="activeTab = 'contacts'">Contacts</button>
      </div>

      <div class="chat-list-items">
        @for (chat of filteredChats; track chat.id) {
          <button
            class="chat-item"
            [class.active]="selectedId === chat.id"
            [class.unread]="(chat.unreadCount ?? 0) > 0"
            (click)="selectChat.emit(chat.id)"
          >
            <div class="chat-avatar" [class.group]="chat.type === 'group'">
              <span>{{ chat.avatar }}</span>
              @if (chat.type === 'direct') {
                <div class="status-indicator" [ngClass]="getUserStatus(chat)"></div>
              }
            </div>
            <div class="chat-info">
              <div class="chat-top-row">
                <span class="chat-name truncate">{{ chat.name }}</span>
                <span class="chat-time">{{ chat.lastActivity | relativeTime }}</span>
              </div>
              <div class="chat-preview">
                <span class="preview-text truncate">{{ getLastMessage(chat) | truncate:45 }}</span>
                @if ((chat.unreadCount ?? 0) > 0) {
                  <span class="unread-badge">{{ chat.unreadCount }}</span>
                }
              </div>
            </div>
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .chat-list-container {
      width: var(--teams-sidebar-width);
      height: 100%;
      background: var(--teams-sidebar-bg);
      border-right: 1px solid var(--teams-border);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }

    .chat-list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px 8px;

      h2 {
        font-size: 18px;
        font-weight: 700;
      }

      .header-actions {
        display: flex;
        gap: 4px;
      }
    }

    .icon-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);

      .material-icons-round { font-size: 20px; }

      &:hover {
        background: var(--teams-surface-hover);
        color: var(--teams-text-primary);
      }
    }

    .chat-list-search {
      padding: 4px 16px 8px;
    }

    .search-mini {
      display: flex;
      align-items: center;
      background: var(--teams-input-bg);
      border-radius: var(--teams-radius-sm);
      padding: 0 10px;
      height: 32px;

      .material-icons-round {
        font-size: 18px;
        color: var(--teams-text-tertiary);
        margin-right: 8px;
      }

      input {
        flex: 1;
        height: 100%;
        color: var(--teams-text-primary);

        &::placeholder { color: var(--teams-text-tertiary); }
      }
    }

    .chat-list-tabs {
      display: flex;
      padding: 0 16px;
      border-bottom: 1px solid var(--teams-border);
    }

    .tab {
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      color: var(--teams-text-secondary);
      border-bottom: 2px solid transparent;
      transition: all var(--teams-transition-fast);

      &:hover {
        color: var(--teams-text-primary);
      }

      &.active {
        color: var(--teams-primary-hover);
        border-bottom-color: var(--teams-primary);
      }
    }

    .chat-list-items {
      flex: 1;
      overflow-y: auto;
      padding: 4px 8px;
    }

    .chat-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--teams-radius-md);
      width: 100%;
      text-align: left;
      transition: all var(--teams-transition-fast);
      animation: fadeInUp 0.3s ease;

      &:hover {
        background: var(--teams-surface-hover);
      }

      &.active {
        background: var(--teams-surface-active);
      }

      &.unread .chat-name {
        font-weight: 700;
        color: var(--teams-text-primary);
      }
    }

    .chat-avatar {
      position: relative;
      width: 40px;
      height: 40px;
      border-radius: var(--teams-radius-full);
      background: var(--teams-surface-hover);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      flex-shrink: 0;

      &.group {
        border-radius: var(--teams-radius-md);
        background: var(--teams-primary-dark);
      }
    }

    .status-indicator {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 2px solid var(--teams-sidebar-bg);

      &.online { background: var(--teams-online); }
      &.away { background: var(--teams-away); }
      &.busy { background: var(--teams-busy); }
      &.offline { background: var(--teams-offline); }
    }

    .chat-info {
      flex: 1;
      min-width: 0;
    }

    .chat-top-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2px;
    }

    .chat-name {
      font-size: 14px;
      font-weight: 400;
      color: var(--teams-text-primary);
    }

    .chat-time {
      font-size: 11px;
      color: var(--teams-text-tertiary);
      flex-shrink: 0;
      margin-left: 8px;
    }

    .chat-preview {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .preview-text {
      font-size: 12px;
      color: var(--teams-text-secondary);
      flex: 1;
      min-width: 0;
    }

    .unread-badge {
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      background: var(--teams-primary);
      color: white;
      font-size: 11px;
      font-weight: 700;
      border-radius: 9px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-left: 8px;
    }
  `]
})
export class ChatListComponent {
  @Input() conversations: Conversation[] = [];
  @Input() selectedId = '';
  @Output() selectChat = new EventEmitter<string>();

  activeTab = 'recent';
  filterText = '';
  filteredChats: Conversation[] = [];

  constructor(private data: MockDataService) {}

  ngOnInit() {
    this.filteredChats = this.conversations;
  }

  ngOnChanges() {
    this.onFilter();
  }

  onFilter() {
    const q = this.filterText.toLowerCase();
    this.filteredChats = this.conversations.filter(c =>
      c.name.toLowerCase().includes(q)
    );
  }

  getLastMessage(chat: Conversation): string {
    if (!chat.messages.length) return '';
    const last = chat.messages[chat.messages.length - 1];
    const sender = this.data.getUser(last.senderId);
    const name = last.senderId === 'u-me' ? 'You' : sender.name.split(' ')[0];
    return `${name}: ${last.content}`;
  }

  getUserStatus(chat: Conversation): string {
    const otherId = chat.members.find(m => m !== 'u-me') || '';
    return this.data.getUser(otherId).status;
  }
}
