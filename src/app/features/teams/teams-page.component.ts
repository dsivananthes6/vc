import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockDataService } from '../../core/mock-data.service';
import { Team, Channel, Message } from '../../core/models';
import { TimeFormatPipe } from '../../shared/pipes';

@Component({
  selector: 'app-teams-page',
  standalone: true,
  imports: [CommonModule, TimeFormatPipe],
  template: `
    <div class="teams-page">
      <!-- Sidebar -->
      <div class="teams-sidebar">
        <div class="sidebar-header">
          <h2>Teams</h2>
          <div class="header-actions">
            <button class="icon-btn" title="Join or create team">
              <span class="material-icons-round">add_box</span>
            </button>
          </div>
        </div>

        <div class="teams-tree">
          @for (team of teams; track team.id) {
            <div class="team-node">
              <button class="team-header" (click)="toggleTeam(team.id)">
                <span class="material-icons-round expand-icon"
                  [class.expanded]="expandedTeams.has(team.id)">
                  chevron_right
                </span>
                <span class="team-icon">{{ team.icon }}</span>
                <span class="team-name">{{ team.name }}</span>
              </button>

              @if (expandedTeams.has(team.id)) {
                <div class="channels-list">
                  @for (channel of team.channels; track channel.id) {
                    <button
                      class="channel-item"
                      [class.active]="selectedChannelId === channel.id"
                      (click)="selectChannel(team, channel)"
                    >
                      <span class="channel-hash">#</span>
                      <span class="channel-name">{{ channel.name }}</span>
                      @if ((channel.unreadCount ?? 0) > 0) {
                        <span class="channel-badge">{{ channel.unreadCount }}</span>
                      }
                    </button>
                  }
                </div>
              }
            </div>
          }
        </div>
      </div>

      <!-- Content -->
      <div class="teams-content" *ngIf="selectedChannel; else emptyTeams">
        <div class="channel-header">
          <div class="channel-header-left">
            <span class="channel-header-icon">{{ selectedTeam?.icon }}</span>
            <div>
              <span class="channel-header-name">{{ selectedTeam?.name }} > {{ selectedChannel.name }}</span>
              <span class="channel-header-desc">{{ selectedChannel.description }}</span>
            </div>
          </div>
          <div class="channel-tabs">
            <button class="ch-tab active">Posts</button>
            <button class="ch-tab">Files</button>
            <button class="ch-tab">Wiki</button>
          </div>
        </div>

        <div class="channel-messages">
          @for (msg of selectedChannel.messages; track msg.id; let i = $index) {
            <div
              class="message-group"
              [class.self]="msg.senderId === 'u-me'"
              [class.show-avatar]="shouldShowAvatar(i)"
              [style.animation-delay]="(i * 0.04) + 's'"
            >
              @if (shouldShowAvatar(i)) {
                <div class="msg-avatar">
                  <span>{{ getUser(msg.senderId).avatar }}</span>
                </div>
              }
              <div class="msg-content" [class.continued]="!shouldShowAvatar(i)">
                @if (shouldShowAvatar(i)) {
                  <div class="msg-header">
                    <span class="msg-sender">{{ msg.senderId === 'u-me' ? 'You' : getUser(msg.senderId).name }}</span>
                    <span class="msg-time">{{ msg.timestamp | timeFormat }}</span>
                  </div>
                }
                <div class="msg-bubble">
                  <p>{{ msg.content }}</p>
                </div>
                @if (msg.reactions && msg.reactions.length > 0) {
                  <div class="msg-reactions">
                    @for (r of msg.reactions; track r.emoji) {
                      <span class="reaction-chip">{{ r.emoji }} {{ r.users.length }}</span>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>

        <div class="channel-compose">
          <div class="compose-box">
            <div
              class="compose-input"
              contenteditable="true"
              [attr.data-placeholder]="'Reply in ' + selectedChannel.name"
            ></div>
            <button class="send-btn">
              <span class="material-icons-round">send</span>
            </button>
          </div>
        </div>
      </div>

      <ng-template #emptyTeams>
        <div class="empty-state">
          <span class="material-icons-round">groups</span>
          <h3>Select a channel</h3>
          <p>Choose a team and channel to view posts</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .teams-page {
      display: flex;
      height: 100%;
      width: 100%;
    }

    /* Sidebar */
    .teams-sidebar {
      width: var(--teams-sidebar-width);
      background: var(--teams-sidebar-bg);
      border-right: 1px solid var(--teams-border);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px 12px;

      h2 { font-size: 18px; font-weight: 700; }
    }

    .icon-btn {
      width: 32px; height: 32px;
      display: flex; align-items: center; justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);
      .material-icons-round { font-size: 20px; }
      &:hover { background: var(--teams-surface-hover); color: var(--teams-text-primary); }
    }

    .teams-tree {
      flex: 1;
      overflow-y: auto;
      padding: 0 8px;
    }

    .team-node { margin-bottom: 2px; }

    .team-header {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 8px 12px;
      border-radius: var(--teams-radius-md);
      color: var(--teams-text-primary);
      font-weight: 600;
      font-size: 14px;
      transition: all var(--teams-transition-fast);

      &:hover { background: var(--teams-surface-hover); }
    }

    .expand-icon {
      font-size: 18px;
      transition: transform var(--teams-transition-fast);
      color: var(--teams-text-secondary);
      &.expanded { transform: rotate(90deg); }
    }

    .team-icon { font-size: 18px; }

    .channels-list {
      padding-left: 24px;
      animation: fadeIn 0.2s ease;
    }

    .channel-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 6px 12px;
      border-radius: var(--teams-radius-sm);
      font-size: 13px;
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);

      &:hover { background: var(--teams-surface-hover); color: var(--teams-text-primary); }
      &.active { background: var(--teams-surface-active); color: var(--teams-text-primary); font-weight: 600; }
    }

    .channel-hash {
      font-weight: 700;
      font-size: 14px;
      color: var(--teams-text-tertiary);
    }

    .channel-name { flex: 1; }

    .channel-badge {
      min-width: 18px; height: 18px; padding: 0 5px;
      background: var(--teams-primary);
      color: white; font-size: 11px; font-weight: 700;
      border-radius: 9px;
      display: flex; align-items: center; justify-content: center;
    }

    /* Content */
    .teams-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: var(--teams-bg);
      min-width: 0;
    }

    .channel-header {
      padding: 12px 20px;
      border-bottom: 1px solid var(--teams-border);
      background: var(--teams-surface);
    }

    .channel-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }

    .channel-header-icon { font-size: 20px; }

    .channel-header-name {
      display: block;
      font-size: 14px;
      font-weight: 700;
    }

    .channel-header-desc {
      display: block;
      font-size: 12px;
      color: var(--teams-text-secondary);
    }

    .channel-tabs {
      display: flex;
      gap: 0;
    }

    .ch-tab {
      padding: 6px 16px;
      font-size: 13px;
      font-weight: 600;
      color: var(--teams-text-secondary);
      border-bottom: 2px solid transparent;
      transition: all var(--teams-transition-fast);

      &:hover { color: var(--teams-text-primary); }
      &.active { color: var(--teams-primary-hover); border-bottom-color: var(--teams-primary); }
    }

    /* Messages */
    .channel-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .message-group {
      display: flex;
      gap: 12px;
      padding: 4px 0;
      animation: fadeInUp 0.35s ease both;

      &.show-avatar { margin-top: 12px; }
      &.self .msg-bubble { background: var(--teams-bubble-self); }
    }

    .msg-avatar {
      width: 32px; height: 32px;
      border-radius: var(--teams-radius-full);
      background: var(--teams-surface-hover);
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; flex-shrink: 0; margin-top: 2px;
    }

    .msg-content {
      flex: 1; min-width: 0;
      &.continued { margin-left: 44px; }
    }

    .msg-header {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 2px;
    }

    .msg-sender { font-size: 13px; font-weight: 700; }
    .msg-time { font-size: 11px; color: var(--teams-text-tertiary); }

    .msg-bubble {
      background: var(--teams-bubble-other);
      border-radius: var(--teams-radius-md);
      padding: 8px 12px;
      display: inline-block;
      max-width: 85%;

      p { word-wrap: break-word; white-space: pre-wrap; font-size: 14px; line-height: 1.5; }
    }

    .msg-reactions {
      display: flex; gap: 4px; margin-top: 4px;
    }

    .reaction-chip {
      padding: 2px 8px;
      background: var(--teams-surface-hover);
      border: 1px solid var(--teams-border);
      border-radius: 12px;
      font-size: 12px;
    }

    /* Compose */
    .channel-compose {
      border-top: 1px solid var(--teams-border);
      background: var(--teams-surface);
      padding: 12px 20px;
    }

    .compose-box {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      background: var(--teams-compose-bg);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-md);
      padding: 8px 12px;
      transition: border-color var(--teams-transition-fast);

      &:focus-within { border-color: var(--teams-primary); }
    }

    .compose-input {
      flex: 1;
      min-height: 20px;
      max-height: 120px;
      overflow-y: auto;
      color: var(--teams-text-primary);
      font-size: 14px;
      outline: none;

      &:empty::before {
        content: attr(data-placeholder);
        color: var(--teams-text-tertiary);
        pointer-events: none;
      }
    }

    .send-btn {
      width: 32px; height: 32px;
      display: flex; align-items: center; justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-tertiary);
      transition: all var(--teams-transition-fast);
      .material-icons-round { font-size: 20px; }
      &:hover { background: var(--teams-primary); color: white; }
    }

    .empty-state {
      flex: 1;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      color: var(--teams-text-secondary);
      gap: 12px;

      .material-icons-round { font-size: 64px; color: var(--teams-text-tertiary); }
      h3 { font-size: 18px; font-weight: 600; color: var(--teams-text-primary); }
    }
  `]
})
export class TeamsPageComponent {
  teams: Team[] = [];
  expandedTeams = new Set<string>();
  selectedTeam: Team | null = null;
  selectedChannel: Channel | null = null;
  selectedChannelId = '';

  constructor(private data: MockDataService) {}

  ngOnInit() {
    this.teams = this.data.teams;
    // Expand first team by default
    if (this.teams.length > 0) {
      this.expandedTeams.add(this.teams[0].id);
      if (this.teams[0].channels.length > 0) {
        this.selectChannel(this.teams[0], this.teams[0].channels[0]);
      }
    }
  }

  toggleTeam(id: string) {
    if (this.expandedTeams.has(id)) {
      this.expandedTeams.delete(id);
    } else {
      this.expandedTeams.add(id);
    }
  }

  selectChannel(team: Team, channel: Channel) {
    this.selectedTeam = team;
    this.selectedChannel = channel;
    this.selectedChannelId = channel.id;
  }

  getUser(id: string) {
    return this.data.getUser(id);
  }

  shouldShowAvatar(index: number): boolean {
    if (!this.selectedChannel) return true;
    if (index === 0) return true;
    return this.selectedChannel.messages[index].senderId !== this.selectedChannel.messages[index - 1].senderId;
  }
}
