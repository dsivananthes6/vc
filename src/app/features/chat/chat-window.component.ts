import { Component, Input, ElementRef, ViewChild, OnChanges, SimpleChanges, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Conversation, Message } from '../../core/models';
import { MockDataService } from '../../core/mock-data.service';
import { TimeFormatPipe } from '../../shared/pipes';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, TimeFormatPipe],
  template: `
    <div class="chat-window" *ngIf="conversation">
      <!-- Header -->
      <div class="chat-header">
        <div class="header-left">
          <div class="header-avatar" [class.group]="conversation.type === 'group'">
            <span>{{ conversation.avatar }}</span>
          </div>
          <div class="header-info">
            <span class="header-name">{{ conversation.name }}</span>
            <span class="header-meta">{{ getMemberNames() }}</span>
          </div>
        </div>
        <div class="header-actions">
          <button class="h-btn" title="Video call">
            <span class="material-icons-round">videocam</span>
          </button>
          <button class="h-btn" title="Audio call">
            <span class="material-icons-round">call</span>
          </button>
          <button class="h-btn" title="Share screen">
            <span class="material-icons-round">screen_share</span>
          </button>
          <button class="h-btn" title="Add people">
            <span class="material-icons-round">person_add</span>
          </button>
          <div class="header-divider"></div>
          <button class="h-btn" title="Chat info">
            <span class="material-icons-round">info</span>
          </button>
        </div>
      </div>

      <!-- Messages -->
      <div class="messages-area" #messagesArea>
        <div class="messages-list">
          @for (msg of conversation.messages; track msg.id; let i = $index) {
            <div
              class="message-group"
              [class.self]="msg.senderId === 'u-me'"
              [class.show-avatar]="shouldShowAvatar(i)"
              [style.animation-delay]="(i * 0.03) + 's'"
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
                    @for (reaction of msg.reactions; track reaction.emoji) {
                      <button class="reaction-chip">
                        <span class="reaction-emoji">{{ reaction.emoji }}</span>
                        <span class="reaction-count">{{ reaction.users.length }}</span>
                      </button>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Compose -->
      <div class="compose-area">
        <div class="compose-toolbar">
          <button class="compose-btn" title="Format">
            <span class="material-icons-round">text_format</span>
          </button>
          <button class="compose-btn" title="Attach file">
            <span class="material-icons-round">attach_file</span>
          </button>
          <button class="compose-btn" title="Emoji">
            <span class="material-icons-round">emoji_emotions</span>
          </button>
          <button class="compose-btn" title="GIF">
            <span class="material-icons-round">gif_box</span>
          </button>
          <button class="compose-btn" title="Sticker">
            <span class="material-icons-round">sticky_note_2</span>
          </button>
          <button class="compose-btn" title="Schedule send">
            <span class="material-icons-round">schedule_send</span>
          </button>
        </div>
        <div class="compose-input-area">
          <div
            class="compose-input"
            contenteditable="true"
            [attr.data-placeholder]="'Type a new message'"
            (keydown.enter)="onSend($event)"
          ></div>
          <button class="send-btn" title="Send" (click)="onSendClick()">
            <span class="material-icons-round">send</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div class="empty-state" *ngIf="!conversation">
      <span class="material-icons-round empty-icon">chat_bubble_outline</span>
      <h3>Select a chat</h3>
      <p>Pick a conversation from the list to start messaging</p>
    </div>
  `,
  styles: [`
    :host {
      display: flex;
      flex: 1;
      min-width: 0;
    }

    .chat-window {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: var(--teams-bg);
      min-width: 0;
    }

    /* Header */
    .chat-header {
      height: 52px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      border-bottom: 1px solid var(--teams-border);
      background: var(--teams-surface);
      flex-shrink: 0;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .header-avatar {
      width: 32px;
      height: 32px;
      border-radius: var(--teams-radius-full);
      background: var(--teams-surface-hover);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;

      &.group {
        border-radius: var(--teams-radius-sm);
        background: var(--teams-primary-dark);
      }
    }

    .header-name {
      font-size: 14px;
      font-weight: 700;
      display: block;
    }

    .header-meta {
      font-size: 12px;
      color: var(--teams-text-secondary);
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .h-btn {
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

    .header-divider {
      width: 1px;
      height: 20px;
      background: var(--teams-border);
      margin: 0 4px;
    }

    /* Messages */
    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: 16px 20px;
    }

    .messages-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .message-group {
      display: flex;
      gap: 12px;
      padding: 4px 0;
      animation: fadeInUp 0.35s ease both;

      &.show-avatar {
        margin-top: 12px;
      }

      &.self {
        .msg-bubble {
          background: var(--teams-bubble-self);
        }
      }
    }

    .msg-avatar {
      width: 32px;
      height: 32px;
      border-radius: var(--teams-radius-full);
      background: var(--teams-surface-hover);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .msg-content {
      flex: 1;
      min-width: 0;

      &.continued {
        margin-left: 44px;
      }
    }

    .msg-header {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 2px;
    }

    .msg-sender {
      font-size: 13px;
      font-weight: 700;
    }

    .msg-time {
      font-size: 11px;
      color: var(--teams-text-tertiary);
    }

    .msg-bubble {
      background: var(--teams-bubble-other);
      border-radius: var(--teams-radius-md);
      padding: 8px 12px;
      display: inline-block;
      max-width: 85%;

      p {
        word-wrap: break-word;
        white-space: pre-wrap;
        font-size: 14px;
        line-height: 1.5;
      }
    }

    .msg-reactions {
      display: flex;
      gap: 4px;
      margin-top: 4px;
    }

    .reaction-chip {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      background: var(--teams-surface-hover);
      border: 1px solid var(--teams-border);
      border-radius: 12px;
      font-size: 12px;
      transition: all var(--teams-transition-fast);

      &:hover {
        background: var(--teams-surface-active);
        border-color: var(--teams-primary);
      }
    }

    .reaction-emoji { font-size: 14px; }
    .reaction-count { color: var(--teams-text-secondary); font-size: 11px; }

    /* Compose */
    .compose-area {
      border-top: 1px solid var(--teams-border);
      background: var(--teams-surface);
      padding: 8px 20px 12px;
      flex-shrink: 0;
    }

    .compose-toolbar {
      display: flex;
      gap: 2px;
      margin-bottom: 4px;
    }

    .compose-btn {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-tertiary);
      transition: all var(--teams-transition-fast);

      .material-icons-round { font-size: 18px; }

      &:hover {
        background: var(--teams-surface-hover);
        color: var(--teams-text-primary);
      }
    }

    .compose-input-area {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      background: var(--teams-compose-bg);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-md);
      padding: 8px 12px;
      transition: border-color var(--teams-transition-fast);

      &:focus-within {
        border-color: var(--teams-primary);
      }
    }

    .compose-input {
      flex: 1;
      min-height: 20px;
      max-height: 120px;
      overflow-y: auto;
      color: var(--teams-text-primary);
      font-size: 14px;
      line-height: 1.4;
      outline: none;

      &:empty::before {
        content: attr(data-placeholder);
        color: var(--teams-text-tertiary);
        pointer-events: none;
      }
    }

    .send-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-tertiary);
      transition: all var(--teams-transition-fast);
      flex-shrink: 0;

      .material-icons-round { font-size: 20px; }

      &:hover {
        background: var(--teams-primary);
        color: white;
      }
    }

    /* Empty state */
    .empty-state {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--teams-text-secondary);
      gap: 12px;

      .empty-icon {
        font-size: 64px;
        color: var(--teams-text-tertiary);
      }

      h3 {
        font-size: 18px;
        font-weight: 600;
        color: var(--teams-text-primary);
      }

      p {
        font-size: 14px;
      }
    }
  `]
})
export class ChatWindowComponent implements OnChanges, AfterViewChecked {
  @Input() conversation: Conversation | null = null;
  @ViewChild('messagesArea') messagesArea!: ElementRef;

  private shouldScroll = false;

  constructor(private data: MockDataService) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['conversation']) {
      this.shouldScroll = true;
    }
  }

  ngAfterViewChecked() {
    if (this.shouldScroll && this.messagesArea) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  getUser(id: string) {
    return this.data.getUser(id);
  }

  getMemberNames(): string {
    if (!this.conversation) return '';
    return this.conversation.members
      .map(id => this.data.getUser(id).name)
      .join(', ');
  }

  shouldShowAvatar(index: number): boolean {
    if (!this.conversation) return true;
    if (index === 0) return true;
    return this.conversation.messages[index].senderId !== this.conversation.messages[index - 1].senderId;
  }

  scrollToBottom() {
    try {
      const el = this.messagesArea.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch (e) {}
  }

  onSend(event: Event) {
    event.preventDefault();
    this.onSendClick();
  }

  onSendClick() {
    // Find the compose input and add message
    const el = document.querySelector('.compose-input') as HTMLElement;
    if (!el || !el.textContent?.trim() || !this.conversation) return;

    const newMsg: Message = {
      id: 'msg-' + Date.now(),
      senderId: 'u-me',
      content: el.textContent.trim(),
      timestamp: new Date(),
      reactions: [],
      isRead: true,
      type: 'text'
    };

    this.conversation.messages.push(newMsg);
    el.textContent = '';
    this.shouldScroll = true;
  }
}
