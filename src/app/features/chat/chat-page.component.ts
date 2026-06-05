import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockDataService } from '../../core/mock-data.service';
import { ChatListComponent } from './chat-list.component';
import { ChatWindowComponent } from './chat-window.component';
import { Conversation } from '../../core/models';

@Component({
  selector: 'app-chat-page',
  standalone: true,
  imports: [CommonModule, ChatListComponent, ChatWindowComponent],
  template: `
    <div class="chat-page">
      <app-chat-list
        [conversations]="conversations"
        [selectedId]="selectedId"
        (selectChat)="onSelectChat($event)"
      />
      <app-chat-window [conversation]="selectedConversation" />
    </div>
  `,
  styles: [`
    .chat-page {
      display: flex;
      height: 100%;
      width: 100%;
    }
  `]
})
export class ChatPageComponent {
  conversations: Conversation[] = [];
  selectedId = '';
  selectedConversation: Conversation | null = null;

  constructor(private data: MockDataService) {}

  ngOnInit() {
    this.conversations = this.data.conversations;
    if (this.conversations.length > 0) {
      this.onSelectChat(this.conversations[0].id);
    }
  }

  onSelectChat(id: string) {
    this.selectedId = id;
    this.selectedConversation = this.data.getConversation(id) || null;
  }
}
