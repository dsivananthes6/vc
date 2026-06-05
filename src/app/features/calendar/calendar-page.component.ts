import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockDataService } from '../../core/mock-data.service';
import { Meeting } from '../../core/models';
import { TimeFormatPipe } from '../../shared/pipes';

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  imports: [CommonModule, TimeFormatPipe],
  template: `
    <div class="calendar-page">
      <div class="calendar-header">
        <div class="cal-title-row">
          <h2>Calendar</h2>
          <div class="cal-actions">
            <button class="cal-btn primary">
              <span class="material-icons-round">add</span>
              New meeting
            </button>
          </div>
        </div>
        <div class="cal-nav">
          <button class="nav-btn" (click)="prevDay()">
            <span class="material-icons-round">chevron_left</span>
          </button>
          <span class="cal-date">{{ formatDate() }}</span>
          <button class="nav-btn" (click)="nextDay()">
            <span class="material-icons-round">chevron_right</span>
          </button>
          <button class="today-btn" (click)="goToday()">Today</button>
        </div>
        <div class="view-tabs">
          <button class="v-tab" [class.active]="view === 'day'" (click)="view = 'day'">Day</button>
          <button class="v-tab" [class.active]="view === 'week'" (click)="view = 'week'">Work week</button>
          <button class="v-tab" [class.active]="view === 'month'" (click)="view = 'month'">Week</button>
        </div>
      </div>

      <div class="calendar-body">
        <div class="time-grid">
          @for (hour of hours; track hour) {
            <div class="time-row">
              <div class="time-label">{{ formatHour(hour) }}</div>
              <div class="time-cell">
                @for (meeting of getMeetingsAtHour(hour); track meeting.id) {
                  <div
                    class="meeting-card"
                    [style.background]="meeting.color + '22'"
                    [style.border-left-color]="meeting.color"
                    [style.height.px]="getMeetingHeight(meeting)"
                    [style.top.px]="getMeetingTop(meeting, hour)"
                    [style.animation-delay]="'0.1s'"
                  >
                    <div class="meeting-time">
                      {{ meeting.startTime | timeFormat }} – {{ meeting.endTime | timeFormat }}
                    </div>
                    <div class="meeting-title">{{ meeting.title }}</div>
                    <div class="meeting-attendees">
                      @for (id of meeting.attendees.slice(0, 3); track id) {
                        <span class="attendee-avatar">{{ getUser(id).avatar }}</span>
                      }
                      @if (meeting.attendees.length > 3) {
                        <span class="more-count">+{{ meeting.attendees.length - 3 }}</span>
                      }
                    </div>
                    @if (meeting.isOnline) {
                      <button class="join-btn" [style.background]="meeting.color">
                        <span class="material-icons-round">videocam</span>
                        Join
                      </button>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .calendar-page {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      background: var(--teams-bg);
    }

    .calendar-header {
      padding: 16px 24px 0;
      background: var(--teams-surface);
      border-bottom: 1px solid var(--teams-border);
      flex-shrink: 0;
    }

    .cal-title-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;

      h2 { font-size: 18px; font-weight: 700; }
    }

    .cal-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 16px;
      border-radius: var(--teams-radius-sm);
      font-size: 13px;
      font-weight: 600;
      transition: all var(--teams-transition-fast);

      .material-icons-round { font-size: 18px; }

      &.primary {
        background: var(--teams-primary);
        color: white;

        &:hover { background: var(--teams-primary-hover); }
      }
    }

    .cal-nav {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }

    .nav-btn {
      width: 28px; height: 28px;
      display: flex; align-items: center; justify-content: center;
      border-radius: var(--teams-radius-sm);
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);
      &:hover { background: var(--teams-surface-hover); }
    }

    .cal-date {
      font-size: 15px;
      font-weight: 600;
      min-width: 200px;
    }

    .today-btn {
      padding: 4px 12px;
      border: 1px solid var(--teams-border);
      border-radius: var(--teams-radius-sm);
      font-size: 12px;
      font-weight: 600;
      color: var(--teams-text-secondary);
      transition: all var(--teams-transition-fast);
      &:hover { background: var(--teams-surface-hover); border-color: var(--teams-primary); color: var(--teams-text-primary); }
    }

    .view-tabs {
      display: flex;
      gap: 0;
    }

    .v-tab {
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      color: var(--teams-text-secondary);
      border-bottom: 2px solid transparent;
      transition: all var(--teams-transition-fast);
      &:hover { color: var(--teams-text-primary); }
      &.active { color: var(--teams-primary-hover); border-bottom-color: var(--teams-primary); }
    }

    .calendar-body {
      flex: 1;
      overflow-y: auto;
      padding: 0 24px;
    }

    .time-grid {
      position: relative;
    }

    .time-row {
      display: flex;
      min-height: 60px;
      border-bottom: 1px solid var(--teams-divider);
      position: relative;
    }

    .time-label {
      width: 72px;
      font-size: 11px;
      color: var(--teams-text-tertiary);
      padding-top: 4px;
      flex-shrink: 0;
      text-align: right;
      padding-right: 12px;
    }

    .time-cell {
      flex: 1;
      position: relative;
      min-height: 60px;
    }

    .meeting-card {
      position: absolute;
      left: 4px;
      right: 4px;
      border-left: 4px solid;
      border-radius: var(--teams-radius-sm);
      padding: 8px 12px;
      cursor: pointer;
      transition: all var(--teams-transition-fast);
      animation: fadeInUp 0.4s ease both;
      z-index: 1;

      &:hover {
        transform: translateY(-1px);
        box-shadow: var(--teams-shadow-md);
      }
    }

    .meeting-time {
      font-size: 11px;
      color: var(--teams-text-secondary);
      margin-bottom: 2px;
    }

    .meeting-title {
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .meeting-attendees {
      display: flex;
      align-items: center;
      gap: 2px;
      margin-bottom: 6px;
    }

    .attendee-avatar {
      font-size: 14px;
    }

    .more-count {
      font-size: 11px;
      color: var(--teams-text-secondary);
      margin-left: 2px;
    }

    .join-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 12px;
      border-radius: var(--teams-radius-sm);
      color: white;
      font-size: 12px;
      font-weight: 600;
      transition: all var(--teams-transition-fast);

      .material-icons-round { font-size: 16px; }

      &:hover { filter: brightness(1.1); }
    }
  `]
})
export class CalendarPageComponent {
  meetings: Meeting[] = [];
  currentDate = new Date();
  view = 'day';
  hours: number[] = [];

  constructor(private data: MockDataService) {}

  ngOnInit() {
    this.meetings = this.data.meetings;
    this.hours = Array.from({ length: 12 }, (_, i) => i + 7); // 7am to 6pm
  }

  formatDate(): string {
    return this.currentDate.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  formatHour(h: number): string {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour = h > 12 ? h - 12 : h;
    return `${hour} ${suffix}`;
  }

  prevDay() {
    this.currentDate = new Date(this.currentDate.getTime() - 86400000);
  }

  nextDay() {
    this.currentDate = new Date(this.currentDate.getTime() + 86400000);
  }

  goToday() {
    this.currentDate = new Date();
  }

  getMeetingsAtHour(hour: number): Meeting[] {
    return this.meetings.filter(m => m.startTime.getHours() === hour);
  }

  getMeetingHeight(meeting: Meeting): number {
    const duration = (meeting.endTime.getTime() - meeting.startTime.getTime()) / 60000;
    return Math.max(duration, 30);
  }

  getMeetingTop(meeting: Meeting, hour: number): number {
    return meeting.startTime.getMinutes();
  }

  getUser(id: string) {
    return this.data.getUser(id);
  }
}
