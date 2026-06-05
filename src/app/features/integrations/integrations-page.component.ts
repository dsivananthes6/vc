import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MockDataService } from '../../core/mock-data.service';
import { ToolIntegration } from '../../core/models';

@Component({
  selector: 'app-integrations-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="integrations-page">
      <!-- Left sidebar: integrations list -->
      <div class="integrations-sidebar">
        <div class="sidebar-header">
          <h2>Integrations</h2>
          <button class="add-btn" (click)="addNewIntegration()" title="Onboard a new tool">
            <span class="material-icons-round">add</span>
            Onboard Tool
          </button>
        </div>

        <div class="integrations-list">
          @for (tool of tools; track tool.id) {
            <button
              class="tool-item"
              [class.active]="selectedToolId === tool.id"
              (click)="selectTool(tool)"
            >
              <div class="tool-icon-wrap" [style.background]="tool.color + '22'">
                <span class="material-icons-round" [style.color]="tool.color">{{ tool.icon }}</span>
              </div>
              <div class="tool-info">
                <span class="tool-name">{{ tool.name }}</span>
                <span class="tool-endpoint truncate">{{ tool.url || 'Not configured' }}</span>
              </div>
              <div class="status-indicator" [class]="tool.status"></div>
            </button>
          }
        </div>
      </div>

      <!-- Main detail panel -->
      <div class="integrations-content" *ngIf="selectedTool; else emptyState">
        <div class="tool-detail-header">
          <div class="tool-meta">
            <div class="tool-icon-large" [style.background]="selectedTool.color + '22'">
              <span class="material-icons-round" [style.color]="selectedTool.color">{{ selectedTool.icon }}</span>
            </div>
            <div>
              <h3>Onboard {{ selectedTool.name }} Integration</h3>
              <div class="status-badge" [class]="selectedTool.status">
                <span class="material-icons-round status-icon">
                  {{ selectedTool.status === 'connected' ? 'check_circle' : selectedTool.status === 'verifying' ? 'sync' : 'error' }}
                </span>
                {{ selectedTool.status === 'connected' ? 'Connected' : selectedTool.status === 'verifying' ? 'Verifying...' : 'Disconnected' }}
              </div>
            </div>
          </div>
          <div class="header-actions">
            @if (selectedTool.status === 'connected') {
              <button class="disconnect-btn" (click)="disconnectTool()">
                Disconnect Tool
              </button>
            }
          </div>
        </div>

        <div class="detail-body">
          <!-- Config Form -->
          <div class="config-section card">
            <h4>Connection Credentials & Endpoint</h4>
            <div class="form-grid">
              <div class="form-group full-width">
                <label>Endpoint / Base URL</label>
                <div class="input-wrap">
                  <span class="material-icons-round input-icon">link</span>
                  <input
                    type="url"
                    [(ngModel)]="selectedTool.url"
                    placeholder="https://your-instance.service-now.com"
                  />
                </div>
              </div>

              <div class="form-group">
                <label>Authentication Type</label>
                <div class="input-wrap">
                  <span class="material-icons-round input-icon">vpn_key</span>
                  <select [(ngModel)]="selectedTool.authType">
                    <option value="api_token">API Token / Token Key</option>
                    <option value="basic">Basic Auth (User/Password)</option>
                    <option value="oauth2">OAuth 2.0 (Client Credentials)</option>
                  </select>
                </div>
              </div>

              <!-- Basic / Token Auth Fields -->
              <ng-container *ngIf="selectedTool.authType === 'basic' || selectedTool.authType === 'api_token'">
                <div class="form-group">
                  <label>Username / Client Email</label>
                  <div class="input-wrap">
                    <span class="material-icons-round input-icon">person</span>
                    <input
                      type="text"
                      [(ngModel)]="selectedTool.credentials.username"
                      placeholder="admin"
                    />
                  </div>
                </div>

                <div class="form-group full-width">
                  <label>{{ selectedTool.authType === 'api_token' ? 'API Token' : 'Password' }}</label>
                  <div class="input-wrap">
                    <span class="material-icons-round input-icon">lock</span>
                    <input
                      type="password"
                      [(ngModel)]="selectedTool.credentials.token"
                      placeholder="••••••••••••••••••••"
                    />
                  </div>
                </div>
              </ng-container>

              <!-- OAuth2 Auth Fields -->
              <ng-container *ngIf="selectedTool.authType === 'oauth2'">
                <div class="form-group">
                  <label>Client ID</label>
                  <div class="input-wrap">
                    <span class="material-icons-round input-icon">fingerprint</span>
                    <input
                      type="text"
                      [(ngModel)]="selectedTool.credentials.clientId"
                      placeholder="Client ID String"
                    />
                  </div>
                </div>

                <div class="form-group">
                  <label>Client Secret</label>
                  <div class="input-wrap">
                    <span class="material-icons-round input-icon">lock</span>
                    <input
                      type="password"
                      [(ngModel)]="selectedTool.credentials.clientSecret"
                      placeholder="••••••••••••••••••••"
                    />
                  </div>
                </div>
              </ng-container>
            </div>

            <div class="form-actions">
              <button
                class="save-btn"
                [disabled]="selectedTool.status === 'verifying'"
                (click)="verifyAndSaveConnection()"
              >
                @if (selectedTool.status === 'verifying') {
                  <span class="material-icons-round spinner">sync</span>
                  Verifying Connection...
                } @else {
                  <span class="material-icons-round">power</span>
                  Save & Verify Connection
                }
              </button>
            </div>
          </div>

          <!-- Suggested Questions Genie Card -->
          <div class="questions-section card" *ngIf="selectedTool.status === 'connected'">
            <div class="questions-header">
              <span class="material-icons-round genie-card-icon">auto_awesome</span>
              <div>
                <h4>Ask Genie 🧞</h4>
                <p>Now that {{ selectedTool.name }} is successfully onboarded, you can ask Genie the following sample questions directly in Chat:</p>
              </div>
            </div>

            <div class="questions-list-items">
              @for (q of selectedTool.suggestedQuestions; track q) {
                <div class="question-row">
                  <span class="material-icons-round q-bullet">help_outline</span>
                  <span class="q-text">"{{ q }}"</span>
                  <button class="try-btn" (click)="tryQuestion(q)">
                    Try in Genie Chat
                    <span class="material-icons-round">arrow_forward</span>
                  </button>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Add New Custom Modal / Overlay form -->
      <ng-template #emptyState>
        <div class="empty-state">
          <span class="material-icons-round empty-icon">extension</span>
          <h3>Select a tool or Onboard a new one</h3>
          <p>Configure credentials and endpoint URL settings to enable integrated Genie smart queries.</p>
          <button class="cal-btn primary" (click)="addNewIntegration()">
            <span class="material-icons-round">add</span>
            Onboard Tool
          </button>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .integrations-page {
      display: flex;
      height: 100%;
      width: 100%;
      background: var(--teams-bg);
    }

    /* Sidebar list */
    .integrations-sidebar {
      width: var(--teams-sidebar-width);
      height: 100%;
      background: var(--teams-sidebar-bg);
      border-right: 1px solid var(--teams-border);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }

    .sidebar-header {
      padding: 16px 20px 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      border-bottom: 1px solid var(--teams-divider);

      h2 { font-size: 18px; font-weight: 700; }
    }

    .add-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 6px 14px;
      background: var(--teams-primary);
      color: white;
      border-radius: var(--teams-radius-sm);
      font-size: 13px;
      font-weight: 600;
      width: 100%;
      transition: all var(--teams-transition-fast);

      .material-icons-round { font-size: 18px; }
      &:hover { background: var(--teams-primary-hover); }
    }

    .integrations-list {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .tool-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--teams-radius-md);
      width: 100%;
      text-align: left;
      transition: all var(--teams-transition-fast);
      position: relative;

      &:hover { background: var(--teams-surface-hover); }
      &.active { background: var(--teams-surface-active); }
    }

    .tool-icon-wrap {
      width: 36px; height: 36px;
      border-radius: var(--teams-radius-sm);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      .material-icons-round { font-size: 20px; }
    }

    .tool-info {
      flex: 1;
      min-width: 0;
    }

    .tool-name {
      display: block;
      font-size: 13.5px;
      font-weight: 600;
      color: var(--teams-text-primary);
    }

    .tool-endpoint {
      display: block;
      font-size: 11px;
      color: var(--teams-text-secondary);
    }

    .status-indicator {
      width: 8px; height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
      &.connected { background: var(--teams-online); }
      &.verifying { background: var(--teams-away); animation: pulseGlow 1.5s infinite; }
      &.disconnected { background: var(--teams-busy); }
    }

    /* Main detail area */
    .integrations-content {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .tool-detail-header {
      padding: 16px 24px;
      background: var(--teams-surface);
      border-bottom: 1px solid var(--teams-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
    }

    .tool-meta {
      display: flex;
      align-items: center;
      gap: 16px;

      h3 { font-size: 16px; font-weight: 700; }
    }

    .tool-icon-large {
      width: 48px; height: 48px;
      border-radius: var(--teams-radius-md);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      .material-icons-round { font-size: 28px; }
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      margin-top: 4px;

      &.connected { background: #92C35322; color: #92C353; }
      &.verifying { background: #FFAA4422; color: #FFAA44; }
      &.disconnected { background: #C4314B22; color: #C4314B; }

      .status-icon { font-size: 14px; }
    }

    .disconnect-btn {
      padding: 6px 14px;
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-sm);
      font-size: 12.5px;
      font-weight: 600;
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);

      &:hover {
        background: #C4314B22;
        color: #C4314B;
        border-color: #C4314B;
      }
    }

    .detail-body {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .card {
      background: var(--teams-surface);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-lg);
      padding: 20px;
      box-shadow: var(--teams-shadow-sm);

      h4 { font-size: 14.5px; font-weight: 700; margin-bottom: 16px; border-bottom: 1px solid var(--teams-divider); padding-bottom: 8px; }
    }

    /* Connection Form Grid */
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;

      &.full-width { grid-column: span 2; }

      label { font-size: 12px; font-weight: 600; color: var(--teams-text-secondary); }
    }

    .input-wrap {
      display: flex;
      align-items: center;
      background: var(--teams-input-bg);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-sm);
      padding: 0 10px;
      height: 36px;
      transition: border-color var(--teams-transition-fast);

      &:focus-within { border-color: var(--teams-primary); }

      .input-icon { font-size: 18px; color: var(--teams-text-tertiary); margin-right: 8px; }

      input, select {
        flex: 1;
        height: 100%;
        color: var(--teams-text-primary);
        font-size: 13.5px;
        background: transparent;
        border: none;
        outline: none;
      }

      select option { background: var(--teams-surface); color: var(--teams-text-primary); }
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
    }

    .save-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 20px;
      background: var(--teams-primary);
      color: white;
      border-radius: var(--teams-radius-sm);
      font-size: 13px;
      font-weight: 600;
      transition: all var(--teams-transition-fast);

      .material-icons-round { font-size: 18px; }
      &:hover:not(:disabled) { background: var(--teams-primary-hover); }
      &:disabled { opacity: 0.7; cursor: not-allowed; }
    }

    @keyframes spin {
      100% { transform: rotate(360deg); }
    }
    .spinner { animation: spin 1.5s linear infinite; }

    /* Suggested Questions Card */
    .questions-header {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 16px;

      h4 { border: none; padding: 0; margin-bottom: 2px; }
      p { font-size: 12.5px; color: var(--teams-text-secondary); }
    }

    .genie-card-icon {
      font-size: 26px;
      color: #E8A8FF;
      background: linear-gradient(135deg, #8A2BE2, #6264A7);
      padding: 6px;
      border-radius: var(--teams-radius-sm);
      box-shadow: 0 0 6px rgba(138, 43, 226, 0.4);
    }

    .questions-list-items {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .question-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      background: var(--teams-input-bg);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-md);
      transition: all var(--teams-transition-fast);

      &:hover { border-color: var(--teams-primary-hover); }
    }

    .q-bullet { font-size: 18px; color: var(--teams-text-tertiary); }
    .q-text { flex: 1; font-size: 13px; font-weight: 500; font-style: italic; color: var(--teams-text-primary); }

    .try-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 12px;
      background: var(--teams-surface-hover);
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-sm);
      font-size: 12px;
      font-weight: 600;
      color: var(--teams-text-link);
      transition: all var(--teams-transition-fast);

      .material-icons-round { font-size: 14px; }
      &:hover { background: var(--teams-primary); color: white; border-color: var(--teams-primary); }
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

      .empty-icon { font-size: 64px; color: var(--teams-text-tertiary); }
      h3 { font-size: 18px; font-weight: 600; color: var(--teams-text-primary); }
    }

    .cal-btn {
      display: flex; align-items: center; gap: 6px; padding: 6px 16px; border-radius: var(--teams-radius-sm); font-size: 13px; font-weight: 600;
      &.primary { background: var(--teams-primary); color: white; &:hover { background: var(--teams-primary-hover); } }
    }
  `]
})
export class IntegrationsPageComponent implements OnInit {
  tools: ToolIntegration[] = [];
  selectedToolId = '';
  selectedTool: ToolIntegration | null = null;

  constructor(
    private data: MockDataService,
    private router: Router
  ) {}

  ngOnInit() {
    this.tools = this.data.getIntegrations();
    if (this.tools.length > 0) {
      this.selectTool(this.tools[0]);
    }
  }

  selectTool(tool: ToolIntegration) {
    this.selectedToolId = tool.id;
    // Clone tool to avoid instant binding changes before click Save
    this.selectedTool = { ...tool, credentials: { ...tool.credentials } };
  }

  verifyAndSaveConnection() {
    if (!this.selectedTool) return;

    this.selectedTool.status = 'verifying';
    // Update local state in sidebar list
    const original = this.tools.find(t => t.id === this.selectedTool!.id);
    if (original) original.status = 'verifying';

    // Simulate verification API delay
    setTimeout(() => {
      if (this.selectedTool) {
        this.selectedTool.status = 'connected';
        this.data.saveIntegration(this.selectedTool);
        // Refresh items list
        this.tools = this.data.getIntegrations();
        const updated = this.tools.find(t => t.id === this.selectedTool!.id);
        if (updated) {
          this.selectedTool = { ...updated, credentials: { ...updated.credentials } };
        }
      }
    }, 1500);
  }

  disconnectTool() {
    if (!this.selectedTool) return;
    this.selectedTool.status = 'disconnected';
    this.data.saveIntegration(this.selectedTool);
    this.tools = this.data.getIntegrations();
  }

  tryQuestion(question: string) {
    // Set pending message for Genie Chat page to consume
    this.data.pendingGenieMessage = question;
    // Redirect to genie route
    this.router.navigate(['/genie']);
  }

  addNewIntegration() {
    // Simulate onboarding a new custom tool integration
    const count = this.tools.length + 1;
    const newTool: ToolIntegration = {
      id: `custom-tool-${count}`,
      name: `Custom Tool ${count}`,
      icon: 'lan',
      color: '#E87D3E',
      url: '',
      authType: 'api_token',
      credentials: {},
      status: 'disconnected',
      suggestedQuestions: [
        `Fetch status updates from Custom Tool ${count}`,
        `Show recent logs on Custom Tool ${count}`,
        `Ping endpoint for Custom Tool ${count}`
      ]
    };

    this.data.saveIntegration(newTool);
    this.tools = this.data.getIntegrations();
    this.selectTool(newTool);
  }
}
