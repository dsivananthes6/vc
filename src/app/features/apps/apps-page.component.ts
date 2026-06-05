import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockDataService } from '../../core/mock-data.service';
import { AppItem, PlannerTask, ApprovalItem, NoteItem, FormItem } from '../../core/models';
import { RelativeTimePipe } from '../../shared/pipes';

@Component({
  selector: 'app-apps-page',
  standalone: true,
  imports: [CommonModule, RelativeTimePipe],
  template: `
    <div class="apps-page">
      <!-- App Launcher -->
      <div class="apps-launcher" *ngIf="!activeApp">
        <div class="launcher-header">
          <h2>Apps</h2>
        </div>
        <div class="apps-grid">
          @for (app of apps; track app.id) {
            <button class="app-card" (click)="openApp(app)" [style.animation-delay]="'0.05s'">
              <div class="app-icon" [style.background]="app.color + '22'">
                <span class="material-icons-round" [style.color]="app.color">{{ app.icon }}</span>
              </div>
              <div class="app-info">
                <span class="app-name">{{ app.name }}</span>
                <span class="app-desc">{{ app.description }}</span>
              </div>
            </button>
          }
        </div>
      </div>

      <!-- Active App -->
      <div class="active-app" *ngIf="activeApp">
        <div class="app-header">
          <button class="back-btn" (click)="activeApp = null">
            <span class="material-icons-round">arrow_back</span>
          </button>
          <div class="app-header-icon" [style.background]="activeApp.color + '22'">
            <span class="material-icons-round" [style.color]="activeApp.color">{{ activeApp.icon }}</span>
          </div>
          <h3>{{ activeApp.name }}</h3>
        </div>

        <!-- Planner -->
        <div class="app-content" *ngIf="activeApp.id === 'planner'">
          <div class="kanban-board">
            @for (col of plannerCols; track col.key) {
              <div class="kanban-col">
                <div class="col-header">
                  <span class="col-title">{{ col.label }}</span>
                  <span class="col-count">{{ getTasksByStatus(col.key).length }}</span>
                </div>
                <div class="col-cards">
                  @for (task of getTasksByStatus(col.key); track task.id) {
                    <div class="task-card" [style.animation-delay]="'0.05s'">
                      <div class="task-priority" [ngClass]="'priority-' + task.priority"></div>
                      <div class="task-body">
                        <span class="task-title">{{ task.title }}</span>
                        <div class="task-meta">
                          <span class="task-assignee">{{ getUser(task.assignee).avatar }} {{ getUser(task.assignee).name.split(' ')[0] }}</span>
                          @if (task.labels) {
                            @for (label of task.labels; track label) {
                              <span class="task-label">{{ label }}</span>
                            }
                          }
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <!-- OneNote -->
        <div class="app-content" *ngIf="activeApp.id === 'onenote'">
          <div class="notes-layout">
            <div class="notes-sidebar">
              @for (note of notes; track note.id) {
                <button
                  class="note-item"
                  [class.active]="selectedNoteId === note.id"
                  (click)="selectedNoteId = note.id"
                >
                  <div class="note-color-bar" [style.background]="note.color"></div>
                  <div class="note-info">
                    <span class="note-title">{{ note.title }}</span>
                    <span class="note-date">{{ note.lastModified | relativeTime }}</span>
                  </div>
                </button>
              }
            </div>
            <div class="note-editor">
              @if (getSelectedNote(); as note) {
                <div class="editor-toolbar">
                  <button class="editor-btn"><span class="material-icons-round">format_bold</span></button>
                  <button class="editor-btn"><span class="material-icons-round">format_italic</span></button>
                  <button class="editor-btn"><span class="material-icons-round">format_underlined</span></button>
                  <div class="toolbar-divider"></div>
                  <button class="editor-btn"><span class="material-icons-round">format_list_bulleted</span></button>
                  <button class="editor-btn"><span class="material-icons-round">format_list_numbered</span></button>
                  <div class="toolbar-divider"></div>
                  <button class="editor-btn"><span class="material-icons-round">code</span></button>
                  <button class="editor-btn"><span class="material-icons-round">link</span></button>
                </div>
                <div class="editor-content">
                  <h1 class="editor-title">{{ note.title }}</h1>
                  <pre class="editor-body">{{ note.content }}</pre>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Approvals -->
        <div class="app-content" *ngIf="activeApp.id === 'approvals'">
          <div class="approvals-list">
            <div class="approvals-tabs">
              <button class="a-tab" [class.active]="approvalTab === 'received'" (click)="approvalTab = 'received'">Received</button>
              <button class="a-tab" [class.active]="approvalTab === 'sent'" (click)="approvalTab = 'sent'">Sent</button>
            </div>
            <div class="approvals-items">
              @for (item of approvals; track item.id) {
                <div class="approval-card" [style.animation-delay]="'0.05s'">
                  <div class="approval-status-icon" [ngClass]="'status-' + item.status">
                    <span class="material-icons-round">
                      {{ item.status === 'approved' ? 'check_circle' : item.status === 'rejected' ? 'cancel' : 'pending' }}
                    </span>
                  </div>
                  <div class="approval-info">
                    <span class="approval-title">{{ item.title }}</span>
                    <div class="approval-meta">
                      <span class="approval-requester">{{ getUser(item.requester).avatar }} {{ getUser(item.requester).name }}</span>
                      <span class="approval-type">{{ item.type }}</span>
                      <span class="approval-date">{{ item.date | relativeTime }}</span>
                    </div>
                  </div>
                  <div class="approval-actions" *ngIf="item.status === 'pending'">
                    <button class="approve-btn">Approve</button>
                    <button class="reject-btn">Reject</button>
                  </div>
                  <span class="approval-badge" *ngIf="item.status !== 'pending'" [ngClass]="'badge-' + item.status">
                    {{ item.status | titlecase }}
                  </span>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Forms -->
        <div class="app-content" *ngIf="activeApp.id === 'forms'">
          <div class="forms-container">
            <div class="forms-header-row">
              <h3>Team Satisfaction Survey</h3>
              <span class="form-responses">{{ getTotalResponses() }} responses</span>
            </div>
            <div class="form-items">
              @for (form of forms; track form.id; let i = $index) {
                <div class="form-card" [style.animation-delay]="(i * 0.08) + 's'">
                  <div class="form-question">
                    <span class="q-number">Q{{ i + 1 }}.</span>
                    {{ form.question }}
                  </div>

                  @if (form.type === 'choice' && form.options && form.responses) {
                    <div class="form-chart">
                      @for (opt of form.options; track opt; let j = $index) {
                        <div class="chart-row">
                          <span class="chart-label">{{ opt }}</span>
                          <div class="chart-bar-wrap">
                            <div
                              class="chart-bar"
                              [style.width.%]="getPercent(form.responses![j], form.totalResponses!)"
                              [style.background]="chartColors[j % chartColors.length]"
                              [style.animation-delay]="(j * 0.1 + 0.2) + 's'"
                            ></div>
                          </div>
                          <span class="chart-value">{{ getPercent(form.responses![j], form.totalResponses!) | number:'1.0-0' }}%</span>
                        </div>
                      }
                    </div>
                  }

                  @if (form.type === 'rating') {
                    <div class="rating-display">
                      <div class="stars">
                        @for (star of [1,2,3,4]; track star) {
                          <span class="material-icons-round star filled">star</span>
                        }
                        <span class="material-icons-round star">star_half</span>
                      </div>
                      <span class="rating-value">4.5 / 5</span>
                      <span class="rating-count">{{ form.totalResponses }} responses</span>
                    </div>
                  }

                  @if (form.type === 'text') {
                    <div class="text-summary">
                      <span class="material-icons-round">description</span>
                      <span>{{ form.totalResponses }} text responses collected</span>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .apps-page {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      background: var(--teams-bg);
    }

    /* Launcher */
    .apps-launcher {
      padding: 24px;
    }

    .launcher-header {
      margin-bottom: 24px;
      h2 { font-size: 18px; font-weight: 700; }
    }

    .apps-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .app-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: var(--teams-surface);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-lg);
      text-align: left;
      transition: all var(--teams-transition-normal);
      animation: fadeInUp 0.4s ease both;

      &:hover {
        background: var(--teams-surface-hover);
        border-color: var(--teams-primary);
        transform: translateY(-2px);
        box-shadow: var(--teams-shadow-md);
      }
    }

    .app-icon {
      width: 48px; height: 48px;
      border-radius: var(--teams-radius-md);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      .material-icons-round { font-size: 28px; }
    }

    .app-name {
      display: block;
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 2px;
    }

    .app-desc {
      font-size: 12px;
      color: var(--teams-text-secondary);
    }

    /* Active App */
    .active-app {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .app-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 20px;
      border-bottom: 1px solid var(--teams-border);
      background: var(--teams-surface);
      flex-shrink: 0;

      h3 { font-size: 16px; font-weight: 700; }
    }

    .back-btn {
      width: 32px; height: 32px;
      display: flex; align-items: center; justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);
      &:hover { background: var(--teams-surface-hover); }
    }

    .app-header-icon {
      width: 32px; height: 32px;
      border-radius: var(--teams-radius-sm);
      display: flex; align-items: center; justify-content: center;
      .material-icons-round { font-size: 20px; }
    }

    .app-content {
      flex: 1;
      overflow-y: auto;
    }

    /* Planner */
    .kanban-board {
      display: flex;
      gap: 16px;
      padding: 20px;
      height: 100%;
      overflow-x: auto;
    }

    .kanban-col {
      min-width: 280px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .col-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      margin-bottom: 8px;
    }

    .col-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--teams-text-secondary);
    }

    .col-count {
      width: 24px; height: 24px;
      border-radius: 50%;
      background: var(--teams-surface-hover);
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 600;
      color: var(--teams-text-secondary);
    }

    .col-cards {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .task-card {
      display: flex;
      gap: 0;
      background: var(--teams-surface);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-md);
      overflow: hidden;
      transition: all var(--teams-transition-fast);
      animation: fadeInUp 0.3s ease both;

      &:hover {
        border-color: var(--teams-primary);
        box-shadow: var(--teams-shadow-sm);
        transform: translateY(-1px);
      }
    }

    .task-priority {
      width: 4px;
      flex-shrink: 0;
      &.priority-urgent { background: #C4314B; }
      &.priority-high { background: #FFAA44; }
      &.priority-medium { background: #4F6BED; }
      &.priority-low { background: #92C353; }
    }

    .task-body {
      padding: 12px;
      flex: 1;
    }

    .task-title {
      display: block;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .task-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .task-assignee {
      font-size: 12px;
      color: var(--teams-text-secondary);
    }

    .task-label {
      padding: 2px 8px;
      background: var(--teams-surface-hover);
      border-radius: 10px;
      font-size: 11px;
      color: var(--teams-text-secondary);
    }

    /* OneNote */
    .notes-layout {
      display: flex;
      height: 100%;
    }

    .notes-sidebar {
      width: 260px;
      border-right: 1px solid var(--teams-border);
      background: var(--teams-sidebar-bg);
      overflow-y: auto;
      padding: 8px;
    }

    .note-item {
      display: flex;
      align-items: center;
      gap: 0;
      width: 100%;
      text-align: left;
      border-radius: var(--teams-radius-sm);
      overflow: hidden;
      margin-bottom: 4px;
      transition: all var(--teams-transition-fast);

      &:hover { background: var(--teams-surface-hover); }
      &.active { background: var(--teams-surface-active); }
    }

    .note-color-bar {
      width: 4px;
      height: 100%;
      min-height: 48px;
      flex-shrink: 0;
    }

    .note-info {
      padding: 10px 12px;
    }

    .note-title {
      display: block;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 2px;
    }

    .note-date {
      font-size: 11px;
      color: var(--teams-text-tertiary);
    }

    .note-editor {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .editor-toolbar {
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 8px 16px;
      border-bottom: 1px solid var(--teams-border);
      background: var(--teams-surface);
    }

    .editor-btn {
      width: 32px; height: 32px;
      display: flex; align-items: center; justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-secondary);
      .material-icons-round { font-size: 18px; }
      &:hover { background: var(--teams-surface-hover); color: var(--teams-text-primary); }
    }

    .toolbar-divider {
      width: 1px; height: 20px;
      background: var(--teams-border);
      margin: 0 4px;
    }

    .editor-content {
      flex: 1;
      padding: 24px 32px;
      overflow-y: auto;
    }

    .editor-title {
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 16px;
      border-bottom: 2px solid var(--teams-primary);
      padding-bottom: 8px;
    }

    .editor-body {
      font-family: var(--teams-font);
      font-size: 14px;
      line-height: 1.8;
      color: var(--teams-text-secondary);
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    /* Approvals */
    .approvals-list { padding: 20px; }

    .approvals-tabs {
      display: flex;
      margin-bottom: 16px;
      border-bottom: 1px solid var(--teams-border);
    }

    .a-tab {
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      color: var(--teams-text-secondary);
      border-bottom: 2px solid transparent;
      &:hover { color: var(--teams-text-primary); }
      &.active { color: var(--teams-primary-hover); border-bottom-color: var(--teams-primary); }
    }

    .approvals-items {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .approval-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: var(--teams-surface);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-md);
      animation: fadeInUp 0.35s ease both;
      transition: all var(--teams-transition-fast);

      &:hover {
        border-color: var(--teams-primary);
      }
    }

    .approval-status-icon {
      width: 36px; height: 36px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;

      &.status-pending { background: #FFAA4422; .material-icons-round { color: #FFAA44; } }
      &.status-approved { background: #92C35322; .material-icons-round { color: #92C353; } }
      &.status-rejected { background: #C4314B22; .material-icons-round { color: #C4314B; } }
    }

    .approval-info { flex: 1; }

    .approval-title {
      display: block;
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .approval-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 12px;
      color: var(--teams-text-secondary);
    }

    .approval-type {
      padding: 2px 8px;
      background: var(--teams-surface-hover);
      border-radius: 10px;
    }

    .approval-actions {
      display: flex;
      gap: 8px;
    }

    .approve-btn, .reject-btn {
      padding: 6px 16px;
      border-radius: var(--teams-radius-sm);
      font-size: 13px;
      font-weight: 600;
      transition: all var(--teams-transition-fast);
    }

    .approve-btn {
      background: #92C353;
      color: white;
      &:hover { filter: brightness(1.1); }
    }

    .reject-btn {
      background: var(--teams-surface-hover);
      color: var(--teams-text-secondary);
      &:hover { background: #C4314B33; color: #C4314B; }
    }

    .approval-badge {
      padding: 4px 12px;
      border-radius: var(--teams-radius-sm);
      font-size: 12px;
      font-weight: 600;

      &.badge-approved { background: #92C35322; color: #92C353; }
      &.badge-rejected { background: #C4314B22; color: #C4314B; }
    }

    /* Forms */
    .forms-container { padding: 24px; }

    .forms-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;

      h3 { font-size: 18px; font-weight: 700; }
    }

    .form-responses {
      font-size: 13px;
      color: var(--teams-text-secondary);
      padding: 4px 12px;
      background: var(--teams-surface);
      border-radius: var(--teams-radius-sm);
    }

    .form-items {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-card {
      padding: 20px;
      background: var(--teams-surface);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-lg);
      animation: fadeInUp 0.4s ease both;
    }

    .form-question {
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 16px;
    }

    .q-number {
      color: var(--teams-primary);
      margin-right: 6px;
    }

    .form-chart {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .chart-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .chart-label {
      width: 100px;
      font-size: 13px;
      color: var(--teams-text-secondary);
      text-align: right;
      flex-shrink: 0;
    }

    .chart-bar-wrap {
      flex: 1;
      height: 24px;
      background: var(--teams-surface-hover);
      border-radius: 12px;
      overflow: hidden;
    }

    .chart-bar {
      height: 100%;
      border-radius: 12px;
      animation: slideInLeft 0.6s ease both;
      min-width: 4px;
    }

    .chart-value {
      width: 40px;
      font-size: 13px;
      font-weight: 600;
      color: var(--teams-text-secondary);
    }

    .rating-display {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .stars { display: flex; gap: 2px; }

    .star {
      font-size: 28px;
      color: var(--teams-text-tertiary);
      &.filled { color: #FFAA44; }
    }

    .rating-value {
      font-size: 24px;
      font-weight: 700;
      color: var(--teams-primary);
    }

    .rating-count {
      font-size: 13px;
      color: var(--teams-text-secondary);
    }

    .text-summary {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: var(--teams-surface-hover);
      border-radius: var(--teams-radius-md);
      font-size: 13px;
      color: var(--teams-text-secondary);

      .material-icons-round { color: var(--teams-primary); }
    }
  `]
})
export class AppsPageComponent {
  apps: AppItem[] = [];
  activeApp: AppItem | null = null;

  // Planner
  plannerTasks: PlannerTask[] = [];
  plannerCols = [
    { key: 'todo' as const, label: 'To Do' },
    { key: 'inprogress' as const, label: 'In Progress' },
    { key: 'done' as const, label: 'Done' }
  ];

  // Notes
  notes: NoteItem[] = [];
  selectedNoteId = '';

  // Approvals
  approvals: ApprovalItem[] = [];
  approvalTab = 'received';

  // Forms
  forms: FormItem[] = [];
  chartColors = ['#6264A7', '#4F6BED', '#92C353', '#FFAA44', '#C4314B'];

  constructor(private data: MockDataService) {}

  ngOnInit() {
    this.apps = this.data.apps;
    this.plannerTasks = this.data.plannerTasks;
    this.notes = this.data.notes;
    this.approvals = this.data.approvals;
    this.forms = this.data.forms;
    if (this.notes.length > 0) {
      this.selectedNoteId = this.notes[0].id;
    }
  }

  openApp(app: AppItem) {
    this.activeApp = app;
  }

  getUser(id: string) {
    return this.data.getUser(id);
  }

  getTasksByStatus(status: string): PlannerTask[] {
    return this.plannerTasks.filter(t => t.status === status);
  }

  getSelectedNote(): NoteItem | undefined {
    return this.notes.find(n => n.id === this.selectedNoteId);
  }

  getPercent(value: number, total: number): number {
    return total > 0 ? (value / total) * 100 : 0;
  }

  getTotalResponses(): number {
    return this.forms.reduce((sum, f) => sum + (f.totalResponses || 0), 0);
  }
}
