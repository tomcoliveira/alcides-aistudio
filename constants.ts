
import { Service } from './types';
import { GmailIcon, OutlookIcon, NotionIcon, GoogleDriveIcon, ClickUpIcon, MemIcon, CalendarIcon } from './components/icons';

export const SERVICES: Service[] = [
  { name: 'Gmail', icon: GmailIcon },
  { name: 'Outlook', icon: OutlookIcon },
  { name: 'Agenda', icon: CalendarIcon },
  { name: 'Notion', icon: NotionIcon },
  { name: 'Google Suite', icon: GoogleDriveIcon },
  { name: 'ClickUp', icon: ClickUpIcon },
  { name: 'Mem0 (Memória)', icon: MemIcon },
];
