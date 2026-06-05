import { Component, ElementRef, ViewChild, AfterViewChecked, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Message, AdaptiveCard } from '../../core/models';
import { TimeFormatPipe } from '../../shared/pipes';
import { MockDataService } from '../../core/mock-data.service';

@Component({
  selector: 'app-genie-page',
  standalone: true,
  imports: [CommonModule, TimeFormatPipe],
  template: `
    <div class="genie-page">
      <!-- Header -->
      <div class="genie-header">
        <div class="header-left">
          <div class="genie-avatar-logo">
            <span class="material-icons-round">auto_awesome</span>
          </div>
          <div class="header-info">
            <span class="header-name">Genie 🧞</span>
            <span class="header-meta">AI Assistant Bot</span>
          </div>
        </div>
        <div class="header-actions">
          <button class="h-btn" title="Pin">
            <span class="material-icons-round">push_pin</span>
          </button>
          <button class="h-btn" title="Add app">
            <span class="material-icons-round">add</span>
          </button>
        </div>
      </div>

      <!-- Chat area -->
      <div class="chat-area" #chatArea>
        <div class="messages-list">
          @for (msg of messages; track msg.id; let i = $index) {
            <div
              class="message-group"
              [class.self]="msg.senderId === 'user'"
              [class.bot]="msg.senderId === 'genie'"
              [class.system]="msg.senderId === 'system'"
              [style.animation-delay]="'0.05s'"
            >
              @if (msg.senderId === 'genie') {
                <div class="bot-avatar">
                  <span class="material-icons-round">auto_awesome</span>
                </div>
              }

              <div class="msg-content">
                @if (msg.senderId !== 'system') {
                  <div class="msg-header">
                    <span class="msg-sender">{{ msg.senderId === 'user' ? 'You' : 'Genie' }}</span>
                    <span class="msg-time">{{ msg.timestamp | timeFormat }}</span>
                  </div>
                }

                <!-- Bubble text -->
                @if (msg.content) {
                  <div class="msg-bubble">
                    <p [innerHTML]="msg.content"></p>
                  </div>
                }

                <!-- Adaptive Cards -->
                @if (msg.card) {
                  <div class="adaptive-card-container">
                    <div class="adaptive-card">
                      @if (msg.card.title) {
                        <h4 class="card-title">{{ msg.card.title }}</h4>
                      }
                      @if (msg.card.subtitle) {
                        <p class="card-subtitle">{{ msg.card.subtitle }}</p>
                      }
                      @if (msg.card.body) {
                        <p class="card-body" [innerHTML]="msg.card.body"></p>
                      }
                      @if (msg.card.items) {
                        <ul class="card-items-list">
                          @for (item of msg.card.items; track item) {
                            <li>
                              <span class="material-icons-round list-dot">check_circle</span>
                              <span [innerHTML]="item"></span>
                            </li>
                          }
                        </ul>
                      }
                      @if (msg.card.actions) {
                        <div class="card-actions">
                          @for (act of msg.card.actions; track act.label) {
                            <button class="card-btn" (click)="handleCardAction(act.type, act.label)">
                              {{ act.label }}
                            </button>
                          }
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Typing indicator -->
          @if (isTyping) {
            <div class="message-group bot typing">
              <div class="bot-avatar">
                <span class="material-icons-round">auto_awesome</span>
              </div>
              <div class="msg-content">
                <div class="msg-header">
                  <span class="msg-sender">Genie</span>
                </div>
                <div class="typing-bubble">
                  <div class="typing-dot"></div>
                  <div class="typing-dot"></div>
                  <div class="typing-dot"></div>
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Input area -->
      <div class="compose-area">
        <div class="quick-prompts">
          @for (prompt of quickPrompts; track prompt) {
            <button class="prompt-chip" (click)="sendQuickPrompt(prompt)">
              {{ prompt }}
            </button>
          }
        </div>
        <div class="compose-input-area">
          <input
            #msgInput
            type="text"
            placeholder="Ask Genie a question... (e.g., 'help', 'status', 'card', 'joke')"
            (keydown.enter)="onSend(msgInput.value); msgInput.value = ''"
          />
          <button class="send-btn" (click)="onSend(msgInput.value); msgInput.value = ''">
            <span class="material-icons-round">send</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .genie-page {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      background: var(--teams-bg);
    }

    /* Header */
    .genie-header {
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

    .genie-avatar-logo {
      width: 32px;
      height: 32px;
      border-radius: var(--teams-radius-sm);
      background: linear-gradient(135deg, #8A2BE2, #6264A7);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 0 8px rgba(138, 43, 226, 0.4);

      .material-icons-round {
        font-size: 18px;
        animation: pulseGlow 2s infinite;
      }
    }

    .header-name {
      font-size: 14px;
      font-weight: 700;
      display: block;
    }

    .header-meta {
      font-size: 11px;
      color: var(--teams-text-secondary);
    }

    .header-actions {
      display: flex;
      gap: 4px;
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

    /* Chat Area */
    .chat-area {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
    }

    .messages-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .message-group {
      display: flex;
      gap: 12px;
      animation: fadeInUp 0.3s ease both;

      &.self {
        flex-direction: row-reverse;
        .msg-bubble {
          background: var(--teams-bubble-self);
        }
        .msg-header {
          justify-content: flex-end;
        }
        .msg-content {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
      }
    }

    .bot-avatar {
      width: 32px;
      height: 32px;
      border-radius: var(--teams-radius-sm);
      background: linear-gradient(135deg, #8A2BE2, #6264A7);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;

      .material-icons-round {
        font-size: 16px;
      }
    }

    .msg-content {
      flex: 1;
      max-width: 75%;
      min-width: 0;
    }

    .msg-header {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 4px;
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
      padding: 10px 14px;
      display: inline-block;
      width: 100%;

      p {
        word-wrap: break-word;
        white-space: pre-wrap;
        font-size: 13.5px;
        line-height: 1.5;
      }
    }

    /* Typing Indicator Bubble */
    .typing-bubble {
      background: var(--teams-bubble-other);
      border-radius: var(--teams-radius-md);
      padding: 10px 16px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .typing-dot {
      width: 6px;
      height: 6px;
      background-color: var(--teams-text-secondary);
      border-radius: 50%;
      animation: typing-dot 1.4s infinite ease-in-out both;

      &:nth-child(1) { animation-delay: -0.32s; }
      &:nth-child(2) { animation-delay: -0.16s; }
    }

    /* Adaptive Cards */
    .adaptive-card-container {
      margin-top: 8px;
      width: 100%;
    }

    .adaptive-card {
      background: var(--teams-card-bg);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-md);
      padding: 16px;
      box-shadow: var(--teams-shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .card-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--teams-text-primary);
    }

    .card-subtitle {
      font-size: 12px;
      color: var(--teams-text-secondary);
      margin-top: -6px;
    }

    .card-body {
      font-size: 13px;
      color: var(--teams-text-secondary);
      line-height: 1.4;
    }

    .card-items-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 4px 0;

      li {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--teams-text-primary);
      }

      .list-dot {
        font-size: 16px;
        color: var(--teams-online);
      }
    }

    .card-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 6px;
    }

    .card-btn {
      padding: 6px 12px;
      background: var(--teams-surface-hover);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-sm);
      font-size: 12.5px;
      font-weight: 600;
      color: var(--teams-text-link);
      transition: all var(--teams-transition-fast);

      &:hover {
        background: var(--teams-primary);
        color: white;
        border-color: var(--teams-primary);
      }
    }

    /* Compose Area */
    .compose-area {
      border-top: 1px solid var(--teams-border);
      background: var(--teams-surface);
      padding: 12px 20px 20px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .quick-prompts {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 4px;
    }

    .prompt-chip {
      padding: 6px 12px;
      background: var(--teams-input-bg);
      border: 1px solid var(--teams-border);
      border-radius: 14px;
      font-size: 12px;
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);
      white-space: nowrap;

      &:hover {
        background: var(--teams-surface-hover);
        color: var(--teams-text-primary);
        border-color: var(--teams-primary);
      }
    }

    .compose-input-area {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--teams-compose-bg);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-md);
      padding: 6px 12px;
      height: 40px;

      &:focus-within {
        border-color: var(--teams-primary);
      }

      input {
        flex: 1;
        color: var(--teams-text-primary);
        font-size: 14.5px;
        &::placeholder {
          color: var(--teams-text-tertiary);
        }
      }
    }

    .send-btn {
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
        color: var(--teams-primary-hover);
      }
    }
  `]
})
export class GeniePageComponent implements OnInit, AfterViewChecked {
  @ViewChild('chatArea') chatArea!: ElementRef;

  isTyping = false;
  private shouldScroll = false;

  quickPrompts = ['help', 'schedule a meeting', 'show dynamic card', 'tell a joke'];

  constructor(private data: MockDataService) {}

  ngOnInit() {
    if (this.data.pendingGenieMessage) {
      const msg = this.data.pendingGenieMessage;
      this.data.pendingGenieMessage = undefined;
      setTimeout(() => {
        this.onSend(msg);
      }, 400);
    }
  }

  messages: Message[] = [
    {
      id: 'genie-1',
      senderId: 'genie',
      content: `Hello! I am **Genie** 🧞, your AI teammate in Microsoft Teams. I'm here to help you get things done, summarize discussions, and orchestrate apps. <br><br>Here are some things you can ask me:`,
      timestamp: new Date(Date.now() - 5 * 60000),
      card: {
        type: 'hero',
        title: 'Genie Quick Capabilities',
        subtitle: 'Integrated AI Bot Helper',
        items: [
          '**help** — show full list of capabilities',
          '**status** — check system status report',
          '**schedule** — help organize a new team meeting',
          '**joke** — tell a developer joke'
        ],
        actions: [
          { label: 'View Help Docs', type: 'help' },
          { label: 'Schedule Meeting', type: 'schedule' },
          { label: 'Show Card', type: 'card' }
        ]
      }
    }
  ];

  ngAfterViewChecked() {
    if (this.shouldScroll && this.chatArea) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  scrollToBottom() {
    try {
      const el = this.chatArea.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch (e) {}
  }

  onSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;

    // User Message
    this.messages.push({
      id: 'user-' + Date.now(),
      senderId: 'user',
      content: trimmed,
      timestamp: new Date()
    });

    this.shouldScroll = true;

    // Trigger Bot Response
    this.isTyping = true;
    setTimeout(() => {
      this.isTyping = false;
      this.generateBotResponse(trimmed.toLowerCase());
      this.shouldScroll = true;
    }, 1200);
  }

  sendQuickPrompt(prompt: string) {
    this.onSend(prompt);
  }

  handleCardAction(type: string, label: string) {
    // User simulated message clicking card
    this.onSend(label);
  }

  private generateBotResponse(input: string) {
    let content = '';
    let card: AdaptiveCard | undefined;

    if (input.includes('help')) {
      content = `Here are all the details on how I can support you. I have active integrations with the clone's native apps:`;
      card = {
        type: 'list',
        title: 'Genie Assistant Commands & Integrations',
        items: [
          '💬 **Chat integration** — I can analyze mock channels and group chats.',
          '📋 **Planner App** — Ask me to add or show tasks.',
          '⏱️ **Approvals App** — Send status check commands.',
          '📊 **Forms App** — Type "show forms" or "chart" to view results.'
        ],
        actions: [
          { label: 'Show Planner Tasks', type: 'planner' },
          { label: 'Check Approvals', type: 'approvals' }
        ]
      };
    } else if (input.includes('schedule') || input.includes('meeting')) {
      content = `Sure! I can help draft a calendar meeting entry for your team. Here is the generated draft invite:`;
      card = {
        type: 'action',
        title: '📅 Draft Calendar Invite',
        subtitle: 'Project Alpha Sync',
        body: '**Date**: Today<br>**Time**: 4:00 PM – 4:30 PM<br>**Organizer**: Genie (for Hackathon team)<br>**Attendees**: You, Alice, Frank, Grace',
        actions: [
          { label: 'Accept & Add to Calendar', type: 'add_calendar' },
          { label: 'Decline Invite', type: 'decline' }
        ]
      };
    } else if (input.includes('joke')) {
      const jokes = [
        "Why do programmers wear glasses? Because they can't C#! 😂",
        "There are 10 kinds of people in the world: Those who understand binary, and those who don't. 🤖",
        "How many programmers does it take to change a light bulb? None, that's a hardware problem! 💡",
        "A SQL query goes into a bar, walks up to two tables and asks, 'Can I join you?' 🍻"
      ];
      content = jokes[Math.floor(Math.random() * jokes.length)];
    } else if (input.includes('status')) {
      content = `All system services are currently fully operational.`;
      card = {
        type: 'list',
        title: 'Teams Clone System Status',
        items: [
          '🟢 **Chat Service**: Active & responding',
          '🟢 **Teams Channels**: Up and online',
          '🟢 **Planner API**: Connected',
          '🟢 **OneNote Storage**: Sync completed'
        ]
      };
    } else if (input.includes('planner') || input.includes('task')) {
      content = `Here are the top active tasks assigned in the **Planner** App:`;
      card = {
        type: 'list',
        title: 'Active Planner Tasks',
        items: [
          '🔴 **Setup CI/CD pipeline** (Urgent) — Assigned to Frank',
          '🟡 **Implement auth flow** (High) — Assigned to Alice',
          '🔵 **Write unit tests for services** (Medium) — Assigned to You'
        ]
      };
    } else if (input.includes('approval')) {
      content = `You have pending items in the **Approvals** App:`;
      card = {
        type: 'list',
        title: 'Pending Approvals List',
        items: [
          '🟠 **Expense Report — Q2 Travel** requested by Bob Smith',
          '🟠 **Budget Increase — Cloud Services** requested by Frank Chen'
        ]
      };
    } else if (input.includes('card')) {
      content = `Here is a custom dynamic Adaptive Card demonstrating layout options:`;
      card = {
        type: 'hero',
        title: '⚡ Dynamic Hero Card',
        subtitle: 'Interactive UI Layout Demo',
        body: 'This is a nested card layout using Microsoft Teams Design system. Custom colors, border radius, and animations apply directly.',
        actions: [
          { label: 'Action A', type: 'action_a' },
          { label: 'Action B', type: 'action_b' }
        ]
      };
    } else if (input.includes('add_calendar')) {
      content = `✅ Success! The **Project Alpha Sync** meeting has been added to your Calendar for today at 4:00 PM.`;
    } else if (input.includes('servicenow') && (input.includes('incident') || input.includes('open'))) {
      content = `I've fetched your active ServiceNow incidents from your configured ServiceNow endpoint:`;
      card = {
        type: 'list',
        title: 'ServiceNow Incidents (Assigned to You)',
        items: [
          '🔴 **INC0092831** — VPN connection drops frequently (Priority: High)',
          '🟡 **INC0092842** — Outlook calendar sync failing (Priority: Medium)',
          '🟢 **INC0092855** — Laptop battery replacement request (Priority: Low)'
        ],
        actions: [
          { label: 'Refresh Incidents', type: 'show_servicenow_incidents' }
        ]
      };
    } else if (input.includes('chg00302')) {
      content = `Here are the details for ServiceNow Change Request **CHG00302**:`;
      card = {
        type: 'action',
        title: '⚙️ Change Request CHG00302',
        subtitle: 'Production Database Patching',
        body: '**State**: Approved & Scheduled<br>**Scheduled Start**: Saturday 2:00 AM<br>**Risk**: Medium<br>**Assignee Group**: Database Ops<br>**Backout Plan**: Verified',
        actions: [
          { label: 'Open in ServiceNow', type: 'visit_servicenow' }
        ]
      };
    } else if (input.includes('create') && input.includes('servicenow')) {
      content = `I have successfully created a new Incident in ServiceNow for you:`;
      card = {
        type: 'hero',
        title: '✅ ServiceNow Incident Created',
        subtitle: 'INC0092899',
        body: '**Short Description**: VPN connection issue<br>**Created By**: You (via Teams Genie)<br>**Assignment Group**: IT Service Desk<br>**Priority**: P2 - High',
        actions: [
          { label: 'View Incident', type: 'visit_servicenow' }
        ]
      };
    } else if (input.includes('jira') && (input.includes('task') || input.includes('progress') || input.includes('assign'))) {
      content = `Here are the Jira tickets assigned to you:`;
      card = {
        type: 'list',
        title: 'Jira Core Backlog (Assigned to Me)',
        items: [
          '🔴 **JIRA-402** — Bug: Login session expiring prematurely',
          '🟡 **JIRA-405** — Feature: Implement multifactor authentication',
          '🟢 **JIRA-419** — Documentation: Write API integration guidelines'
        ],
        actions: [
          { label: 'Refresh Backlog', type: 'show_jira' }
        ]
      };
    } else if (input.includes('create') && input.includes('jira')) {
      content = `I have successfully created a Jira ticket for you:`;
      card = {
        type: 'hero',
        title: '✅ Jira Ticket Created',
        subtitle: 'JIRA-499',
        body: '**Summary**: Authentication bug in session handling<br>**Reporter**: You (via Teams Genie)<br>**Assignee**: Unassigned<br>**Priority**: P1 - High',
        actions: [
          { label: 'View in Jira', type: 'visit_jira' }
        ]
      };
    } else if (input.includes('confluence')) {
      content = `Here are the Confluence wiki page matches for your search:`;
      card = {
        type: 'list',
        title: 'Confluence Wiki Search Results',
        items: [
          '📄 **API Design Guidelines** — Updated 3 days ago by Charlie Brown',
          '📄 **Release Procedures v2** — Updated last week by Frank Chen',
          '📄 **Sprint 14 Retro Notes** — Updated yesterday by You'
        ],
        actions: [
          { label: 'Open Confluence Wiki', type: 'visit_confluence' }
        ]
      };
    } else {
      content = `I'm not sure how to handle "${textTruncate(input, 30)}". <br>Type **help** to see what I can do, or choose one of the quick prompts below!`;
    }

    this.messages.push({
      id: 'genie-' + Date.now(),
      senderId: 'genie',
      content,
      card,
      timestamp: new Date()
    });
  }
}

function textTruncate(str: string, length: number): string {
  if (str.length > length) {
    return str.substring(0, length) + '...';
  }
  return str;
}
