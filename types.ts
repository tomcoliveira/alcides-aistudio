// FIX: Added import for React to resolve missing namespace error.
import type * as React from 'react';

export interface Message {
  role: 'user' | 'model';
  content: string;
  sources?: GroundingSource[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export type ChatMode = 'chat' | 'search' | 'maps' | 'deepThought';

export interface Service {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface Geolocation {
  latitude: number;
  longitude: number;
}

export interface Reminder {
  id: number;
  text: string;
}
