import { Injectable } from '@angular/core';
import {
  User, Conversation, Message, Team, Channel,
  Meeting, AppItem, PlannerTask, ApprovalItem,
  NoteItem, FormItem, ToolIntegration
} from './models';

@Injectable({ providedIn: 'root' })
export class MockDataService {

  // Share message trigger between Integrations page and Genie Chat
  pendingGenieMessage?: string;

  // ─── Onboarded Tools / Integrations ─────────────────
  integrations: ToolIntegration[] = [
    {
      id: 'jira',
      name: 'Jira',
      icon: 'api',
      color: '#0052CC',
      url: 'https://company.atlassian.net',
      authType: 'api_token',
      credentials: {
        username: 'dev-admin@company.com',
        token: '••••••••••••••••••••'
      },
      status: 'connected',
      suggestedQuestions: [
        'What JIRA tasks are assigned to me?',
        'Create a high priority Jira ticket for auth bug',
        'Show my Jira tickets in progress'
      ]
    },
    {
      id: 'servicenow',
      name: 'ServiceNow',
      icon: 'settings_suggest',
      color: '#81B5A2',
      url: 'https://dev92834.service-now.com',
      authType: 'basic',
      credentials: {
        username: 'admin',
        token: '••••••••••••••••••••'
      },
      status: 'connected',
      suggestedQuestions: [
        'Show my open ServiceNow incidents',
        'Check status of ServiceNow change request CHG00302',
        'Create ServiceNow ticket for VPN issue'
      ]
    },
    {
      id: 'confluence',
      name: 'Confluence',
      icon: 'description',
      color: '#0052CC',
      url: 'https://company.atlassian.net/wiki',
      authType: 'api_token',
      credentials: {
        username: 'dev-admin@company.com',
        token: '••••••••••••••••••••'
      },
      status: 'connected',
      suggestedQuestions: [
        'Search Confluence for API Design Guidelines',
        'Find Confluence docs about release procedures',
        'Show recently updated Confluence pages'
      ]
    }
  ];

  getIntegrations(): ToolIntegration[] {
    return this.integrations;
  }

  saveIntegration(updated: ToolIntegration) {
    const idx = this.integrations.findIndex(i => i.id === updated.id);
    if (idx !== -1) {
      this.integrations[idx] = { ...updated };
    } else {
      this.integrations.push(updated);
    }
  }

  // ─── Users ──────────────────────────────────────────
  readonly currentUser: User = {
    id: 'u-me', name: 'You', avatar: '😊',
    status: 'online', title: 'Software Engineer'
  };

  readonly users: User[] = [
    this.currentUser,
    { id: 'u-alice', name: 'Alice Johnson', avatar: '👩‍💻', status: 'online', title: 'Tech Lead' },
    { id: 'u-bob', name: 'Bob Smith', avatar: '👨‍💼', status: 'away', title: 'PM' },
    { id: 'u-charlie', name: 'Charlie Brown', avatar: '🧑‍🔬', status: 'online', title: 'Backend Dev' },
    { id: 'u-dana', name: 'Dana Lee', avatar: '👩‍🎨', status: 'busy', title: 'UX Designer' },
    { id: 'u-eve', name: 'Eve Martinez', avatar: '👩‍🎓', status: 'online', title: 'UI Designer' },
    { id: 'u-frank', name: 'Frank Chen', avatar: '👨‍🚀', status: 'offline', title: 'DevOps' },
    { id: 'u-grace', name: 'Grace Kim', avatar: '👩‍🏫', status: 'online', title: 'Data Scientist' },
    { id: 'u-heidi', name: 'Heidi Wilson', avatar: '👩‍⚕️', status: 'away', title: 'QA Engineer' },
  ];

  getUser(id: string): User {
    return this.users.find(u => u.id === id) || this.currentUser;
  }

  // ─── Conversations ─────────────────────────────────
  readonly conversations: Conversation[] = [
    // Group chat 1: Project Alpha
    {
      id: 'gc-alpha', name: 'Project Alpha', type: 'group',
      avatar: '🚀',
      members: ['u-me', 'u-alice', 'u-bob', 'u-charlie'],
      unreadCount: 3,
      lastActivity: new Date(Date.now() - 2 * 60000),
      messages: this._alphaMessages()
    },
    // Group chat 2: Design Team
    {
      id: 'gc-design', name: 'Design Team', type: 'group',
      avatar: '🎨',
      members: ['u-me', 'u-dana', 'u-eve'],
      unreadCount: 1,
      lastActivity: new Date(Date.now() - 15 * 60000),
      messages: this._designMessages()
    },
    // Group chat 3: Hackathon 2026
    {
      id: 'gc-hack', name: 'Hackathon 2026', type: 'group',
      avatar: '💡',
      members: ['u-me', 'u-frank', 'u-grace', 'u-heidi'],
      unreadCount: 5,
      lastActivity: new Date(Date.now() - 5 * 60000),
      messages: this._hackathonMessages()
    },
    // DM: Alice
    {
      id: 'dm-alice', name: 'Alice Johnson', type: 'direct',
      avatar: '👩‍💻',
      members: ['u-me', 'u-alice'],
      unreadCount: 0,
      lastActivity: new Date(Date.now() - 45 * 60000),
      messages: this._aliceDm()
    },
    // DM: Bob
    {
      id: 'dm-bob', name: 'Bob Smith', type: 'direct',
      avatar: '👨‍💼',
      members: ['u-me', 'u-bob'],
      unreadCount: 2,
      lastActivity: new Date(Date.now() - 30 * 60000),
      messages: this._bobDm()
    }
  ];

  getConversation(id: string): Conversation | undefined {
    return this.conversations.find(c => c.id === id);
  }

  // ─── Teams ─────────────────────────────────────────
  readonly teams: Team[] = [
    {
      id: 't-eng', name: 'Engineering', icon: '⚙️',
      members: ['u-me', 'u-alice', 'u-charlie', 'u-frank'],
      channels: [
        { id: 'ch-eng-gen', name: 'General', description: 'General engineering discussion', messages: this._engGeneralMsgs(), unreadCount: 2 },
        { id: 'ch-eng-fe', name: 'Frontend', description: 'Frontend development', messages: this._engFrontendMsgs(), unreadCount: 0 },
        { id: 'ch-eng-be', name: 'Backend', description: 'Backend & APIs', messages: this._engBackendMsgs(), unreadCount: 1 },
      ]
    },
    {
      id: 't-mkt', name: 'Marketing', icon: '📣',
      members: ['u-me', 'u-bob', 'u-dana', 'u-eve'],
      channels: [
        { id: 'ch-mkt-gen', name: 'General', description: 'Marketing updates', messages: this._mktGeneralMsgs(), unreadCount: 0 },
        { id: 'ch-mkt-camp', name: 'Campaigns', description: 'Campaign planning', messages: this._mktCampaignMsgs(), unreadCount: 3 },
      ]
    }
  ];

  getTeam(id: string): Team | undefined {
    return this.teams.find(t => t.id === id);
  }

  getChannel(teamId: string, channelId: string): Channel | undefined {
    const team = this.getTeam(teamId);
    return team?.channels.find(c => c.id === channelId);
  }

  // ─── Calendar ──────────────────────────────────────
  readonly meetings: Meeting[] = [
    {
      id: 'm1', title: 'Daily Standup', organizer: 'u-alice',
      startTime: this._todayAt(9, 0), endTime: this._todayAt(9, 15),
      attendees: ['u-me', 'u-alice', 'u-bob', 'u-charlie'],
      color: '#6264A7', isOnline: true
    },
    {
      id: 'm2', title: 'Sprint Planning', organizer: 'u-bob',
      startTime: this._todayAt(10, 0), endTime: this._todayAt(11, 0),
      attendees: ['u-me', 'u-alice', 'u-bob', 'u-charlie', 'u-dana'],
      color: '#4F6BED', isOnline: true
    },
    {
      id: 'm3', title: 'Design Review', organizer: 'u-dana',
      startTime: this._todayAt(14, 0), endTime: this._todayAt(14, 45),
      attendees: ['u-me', 'u-dana', 'u-eve'],
      color: '#C4314B', isOnline: true
    },
    {
      id: 'm4', title: 'Hackathon Check-in', organizer: 'u-grace',
      startTime: this._todayAt(16, 0), endTime: this._todayAt(16, 30),
      attendees: ['u-me', 'u-frank', 'u-grace', 'u-heidi'],
      color: '#92C353', isOnline: true
    }
  ];

  // ─── Apps ──────────────────────────────────────────
  readonly apps: AppItem[] = [
    { id: 'planner', name: 'Planner', icon: 'checklist', description: 'Plan, track, and manage work', color: '#4F6BED' },
    { id: 'onenote', name: 'OneNote', icon: 'note', description: 'Notes and notebooks', color: '#7719AA' },
    { id: 'approvals', name: 'Approvals', icon: 'verified', description: 'Request and manage approvals', color: '#92C353' },
    { id: 'forms', name: 'Forms', icon: 'ballot', description: 'Create surveys and quizzes', color: '#008272' },
  ];

  // ─── Planner tasks ────────────────────────────────
  readonly plannerTasks: PlannerTask[] = [
    { id: 'pt1', title: 'Setup CI/CD pipeline', assignee: 'u-frank', priority: 'high', status: 'done', labels: ['DevOps'] },
    { id: 'pt2', title: 'Design landing page mockup', assignee: 'u-dana', priority: 'medium', status: 'done', labels: ['Design'] },
    { id: 'pt3', title: 'Implement auth flow', assignee: 'u-alice', priority: 'high', status: 'inprogress', labels: ['Frontend'] },
    { id: 'pt4', title: 'Create REST API endpoints', assignee: 'u-charlie', priority: 'high', status: 'inprogress', labels: ['Backend'] },
    { id: 'pt5', title: 'Write unit tests for services', assignee: 'u-me', priority: 'medium', status: 'todo', labels: ['Testing'] },
    { id: 'pt6', title: 'Database schema migration', assignee: 'u-charlie', priority: 'urgent', status: 'inprogress', labels: ['Backend'] },
    { id: 'pt7', title: 'Responsive design audit', assignee: 'u-eve', priority: 'low', status: 'todo', labels: ['Design'] },
    { id: 'pt8', title: 'Performance profiling', assignee: 'u-alice', priority: 'medium', status: 'todo', labels: ['Frontend'] },
    { id: 'pt9', title: 'Security review', assignee: 'u-frank', priority: 'urgent', status: 'todo', labels: ['DevOps'] },
  ];

  // ─── Approvals ─────────────────────────────────────
  readonly approvals: ApprovalItem[] = [
    { id: 'a1', title: 'Expense Report — Q2 Travel', requester: 'u-bob', status: 'pending', date: new Date(Date.now() - 86400000), type: 'Expense' },
    { id: 'a2', title: 'New Hire — Frontend Dev', requester: 'u-alice', status: 'approved', date: new Date(Date.now() - 3 * 86400000), type: 'HR' },
    { id: 'a3', title: 'Budget Increase — Cloud Services', requester: 'u-frank', status: 'pending', date: new Date(Date.now() - 7200000), type: 'Finance' },
    { id: 'a4', title: 'Design System Update v2', requester: 'u-dana', status: 'rejected', date: new Date(Date.now() - 5 * 86400000), type: 'Design' },
    { id: 'a5', title: 'Vendor Contract Renewal', requester: 'u-bob', status: 'approved', date: new Date(Date.now() - 2 * 86400000), type: 'Legal' },
  ];

  // ─── Notes ─────────────────────────────────────────
  readonly notes: NoteItem[] = [
    { id: 'n1', title: 'Sprint Retro Notes', content: '## Sprint 14 Retro\n\n### What went well\n- Feature delivery on time\n- Great collaboration on the auth module\n- QA coverage improved by 20%\n\n### What can improve\n- Reduce context switching\n- Better estimation for backend tasks\n- More pair programming sessions\n\n### Action Items\n1. Set up dedicated focus time blocks\n2. Create estimation templates\n3. Schedule weekly pair programming', lastModified: new Date(Date.now() - 86400000), color: '#6264A7' },
    { id: 'n2', title: 'API Design Guidelines', content: '## REST API Standards\n\n### Naming Conventions\n- Use plural nouns: `/users`, `/teams`\n- Use kebab-case: `/user-profiles`\n- Version in URL: `/api/v1/`\n\n### Response Format\n```json\n{\n  "data": {},\n  "meta": { "page": 1, "total": 100 },\n  "errors": []\n}\n```\n\n### Status Codes\n- 200: Success\n- 201: Created\n- 400: Bad Request\n- 401: Unauthorized\n- 404: Not Found\n- 500: Server Error', lastModified: new Date(Date.now() - 3 * 86400000), color: '#4F6BED' },
    { id: 'n3', title: 'Meeting Quick Notes', content: '## Design Sync — June 3\n\n- Dana presented new component library\n- Agreed on color palette updates\n- Eve to finalize icon set by Friday\n- Next sync: Thursday 2pm', lastModified: new Date(Date.now() - 7200000), color: '#92C353' },
  ];

  // ─── Forms ─────────────────────────────────────────
  readonly forms: FormItem[] = [
    { id: 'f1', question: 'How satisfied are you with the new Teams features?', type: 'rating', totalResponses: 42 },
    { id: 'f2', question: 'Which feature do you use most?', type: 'choice', options: ['Chat', 'Meetings', 'Files', 'Apps'], responses: [28, 35, 15, 12], totalResponses: 90 },
    { id: 'f3', question: 'What improvement would you like to see?', type: 'text', totalResponses: 23 },
    { id: 'f4', question: 'Preferred meeting time?', type: 'choice', options: ['Morning', 'Afternoon', 'Evening'], responses: [45, 38, 17], totalResponses: 100 },
  ];

  // ─── Private helpers ───────────────────────────────

  private _todayAt(h: number, m: number): Date {
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  }

  private _msg(id: string, senderId: string, content: string, minsAgo: number, reactions?: { emoji: string; users: string[] }[], type: 'text' | 'card' | 'system' = 'text'): Message {
    return {
      id, senderId, content, type,
      timestamp: new Date(Date.now() - minsAgo * 60000),
      reactions: reactions || [],
      isRead: true
    };
  }

  private _alphaMessages(): Message[] {
    return [
      this._msg('a1', 'u-alice', 'Good morning team! 🌅 Sprint 14 starts today. Let\'s review the board.', 120),
      this._msg('a2', 'u-bob', 'I\'ve updated the backlog with the new user stories from stakeholder meeting.', 115),
      this._msg('a3', 'u-charlie', 'The API refactoring PR is ready for review. Can someone take a look?', 100, [{ emoji: '👍', users: ['u-alice'] }]),
      this._msg('a4', 'u-me', 'I\'ll review it after standup, Charlie!', 95),
      this._msg('a5', 'u-alice', 'Thanks! Also, we need to discuss the database migration timeline.', 80),
      this._msg('a6', 'u-bob', 'Let\'s block 30 mins after standup for that. I\'ll send a meeting invite.', 75, [{ emoji: '👍', users: ['u-alice', 'u-charlie'] }]),
      this._msg('a7', 'u-charlie', 'Sounds good. I\'ve documented the migration steps in Confluence.', 60),
      this._msg('a8', 'u-alice', 'Perfect. @Charlie can you also add rollback procedures?', 45),
      this._msg('a9', 'u-charlie', 'Already on it! Should be done by EOD.', 30, [{ emoji: '🔥', users: ['u-alice'] }, { emoji: '👍', users: ['u-bob'] }]),
      this._msg('a10', 'u-me', 'The frontend PR for the new dashboard is also up. Linked it in the sprint board.', 15),
      this._msg('a11', 'u-bob', 'Great progress everyone! Let\'s keep this momentum. 🚀', 5, [{ emoji: '🚀', users: ['u-me', 'u-alice'] }]),
      this._msg('a12', 'u-alice', 'Agreed! Don\'t forget to update your estimates in Jira.', 2),
    ];
  }

  private _designMessages(): Message[] {
    return [
      this._msg('d1', 'u-dana', 'Hey team! I\'ve uploaded the new mockups to Figma. Check them out! 🎨', 180),
      this._msg('d2', 'u-eve', 'Love the new color scheme! The gradients look amazing.', 170, [{ emoji: '❤️', users: ['u-dana'] }]),
      this._msg('d3', 'u-me', 'The component library updates are looking really clean, Dana.', 160),
      this._msg('d4', 'u-dana', 'Thanks! I\'m still iterating on the dark mode variants. Need more contrast in some areas.', 140),
      this._msg('d5', 'u-eve', 'I can help with the icon set. I\'ve been working on some custom icons.', 130),
      this._msg('d6', 'u-dana', 'That would be amazing! Can you share your Figma link?', 120, [{ emoji: '🙌', users: ['u-me'] }]),
      this._msg('d7', 'u-eve', 'Here\'s the link: figma.com/file/icons-v2 — WIP but most are done!', 100),
      this._msg('d8', 'u-me', 'The spacing system needs some work. Some components feel too cramped on mobile.', 60),
      this._msg('d9', 'u-dana', 'Good point. Let\'s schedule a mobile-first review session this week.', 45),
      this._msg('d10', 'u-eve', 'Thursday 2pm works for me! 📱', 15, [{ emoji: '👍', users: ['u-dana', 'u-me'] }]),
    ];
  }

  private _hackathonMessages(): Message[] {
    return [
      this._msg('h1', 'u-grace', '🏆 Hackathon 2026 kickoff is next Monday! Who\'s ready?', 300),
      this._msg('h2', 'u-frank', 'Already brainstorming ideas! I\'m thinking something with WebAssembly + AI.', 280),
      this._msg('h3', 'u-heidi', 'Count me in! I want to work on an AR collaboration tool.', 260),
      this._msg('h4', 'u-me', 'Both sound awesome! Can we combine them? AR + AI assistant?', 240, [{ emoji: '💡', users: ['u-grace'] }]),
      this._msg('h5', 'u-grace', 'That\'s genius! An AI-powered AR workspace assistant! 🤯', 220, [{ emoji: '🔥', users: ['u-frank', 'u-heidi'] }]),
      this._msg('h6', 'u-frank', 'I can handle the WASM runtime and performance optimization.', 180),
      this._msg('h7', 'u-heidi', 'I\'ll take QA and demo preparation. Also, I know Three.js well.', 150),
      this._msg('h8', 'u-grace', 'Perfect! I\'ll build the ML model. TensorFlow.js should work for the browser.', 120),
      this._msg('h9', 'u-me', 'I\'ll handle the frontend UI and integration layer. Let\'s use Angular!', 90, [{ emoji: '🎉', users: ['u-grace', 'u-frank', 'u-heidi'] }]),
      this._msg('h10', 'u-frank', 'Created a GitHub repo: github.com/team-alpha/ar-assistant. Everyone has access.', 60),
      this._msg('h11', 'u-grace', 'Added the project board with initial tasks. Let\'s assign them tonight.', 30),
      this._msg('h12', 'u-heidi', 'Done! I\'ve picked up the testing framework setup.', 15),
      this._msg('h13', 'u-frank', 'First commit pushed — basic WASM scaffold is working! 💪', 5, [{ emoji: '🚀', users: ['u-me', 'u-grace'] }]),
    ];
  }

  private _aliceDm(): Message[] {
    return [
      this._msg('dm-a1', 'u-alice', 'Hey, do you have a minute to review my PR?', 120),
      this._msg('dm-a2', 'u-me', 'Sure! Send me the link.', 115),
      this._msg('dm-a3', 'u-alice', 'github.com/project/pull/142 — It\'s the new auth middleware.', 110),
      this._msg('dm-a4', 'u-me', 'Looks solid! Left a few comments on the error handling.', 60),
      this._msg('dm-a5', 'u-alice', 'Thanks! I\'ll address those. Great catches btw 👍', 45, [{ emoji: '🙏', users: ['u-me'] }]),
    ];
  }

  private _bobDm(): Message[] {
    return [
      this._msg('dm-b1', 'u-bob', 'Can you join the stakeholder meeting at 3pm?', 90),
      this._msg('dm-b2', 'u-me', 'What\'s it about?', 85),
      this._msg('dm-b3', 'u-bob', 'Product roadmap for Q3. They want dev input on feasibility.', 80),
      this._msg('dm-b4', 'u-me', 'I\'ll be there! Should I prepare anything?', 60),
      this._msg('dm-b5', 'u-bob', 'Just a rough estimate on the new features. Nothing formal.', 50),
      this._msg('dm-b6', 'u-bob', 'Also, lunch tomorrow? 🍕', 30, [{ emoji: '🍕', users: ['u-me'] }]),
    ];
  }

  private _engGeneralMsgs(): Message[] {
    return [
      this._msg('eg1', 'u-alice', 'Welcome to the Engineering General channel! 👋', 500),
      this._msg('eg2', 'u-charlie', 'Reminder: Code freeze is Friday at 5pm.', 200),
      this._msg('eg3', 'u-frank', 'CI/CD pipeline is now 40% faster after the caching optimization! 🎉', 100, [{ emoji: '🔥', users: ['u-alice', 'u-charlie'] }]),
      this._msg('eg4', 'u-alice', 'Amazing work Frank! Can you document the changes?', 90),
      this._msg('eg5', 'u-frank', 'Already done! Check the wiki.', 80),
    ];
  }

  private _engFrontendMsgs(): Message[] {
    return [
      this._msg('ef1', 'u-alice', 'New component library v3.2 is released.', 400),
      this._msg('ef2', 'u-me', 'The bundle size improved by 15% with the new tree-shaking setup!', 200),
      this._msg('ef3', 'u-alice', 'Great! Let\'s target < 200KB for the next release.', 150),
    ];
  }

  private _engBackendMsgs(): Message[] {
    return [
      this._msg('eb1', 'u-charlie', 'New REST API v2 endpoints are live on staging.', 300),
      this._msg('eb2', 'u-frank', 'Load testing results: 5000 req/s with < 50ms latency. 🏎️', 200, [{ emoji: '🚀', users: ['u-charlie'] }]),
      this._msg('eb3', 'u-charlie', 'Added rate limiting middleware. 1000 req/min per IP.', 100),
      this._msg('eb4', 'u-alice', 'Can we add GraphQL support in the next sprint?', 50),
    ];
  }

  private _mktGeneralMsgs(): Message[] {
    return [
      this._msg('mg1', 'u-bob', 'Welcome to Marketing! 📣', 1000),
      this._msg('mg2', 'u-dana', 'New brand guidelines PDF is in the Files tab.', 500),
      this._msg('mg3', 'u-bob', 'Q2 marketing report is ready for review.', 200),
    ];
  }

  private _mktCampaignMsgs(): Message[] {
    return [
      this._msg('mc1', 'u-bob', 'Summer campaign launch is July 1st. Timeline is tight!', 400),
      this._msg('mc2', 'u-eve', 'Banner designs are ready. 3 variants for A/B testing.', 300, [{ emoji: '🎨', users: ['u-bob'] }]),
      this._msg('mc3', 'u-dana', 'Social media schedule is drafted. Need final copy by Wednesday.', 200),
      this._msg('mc4', 'u-bob', 'Influencer partnerships confirmed: 5 creators, 2M total reach. 🎯', 100, [{ emoji: '🔥', users: ['u-dana', 'u-eve'] }]),
      this._msg('mc5', 'u-eve', 'Email template is in Figma for review.', 50),
    ];
  }
}
