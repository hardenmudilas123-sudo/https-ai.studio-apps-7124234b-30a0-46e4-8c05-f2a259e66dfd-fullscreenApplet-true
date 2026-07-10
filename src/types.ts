export type AppId =
  | 'home'
  | 'phone'
  | 'messages'
  | 'contacts'
  | 'camera'
  | 'gallery'
  | 'settings'
  | 'clock'
  | 'calculator'
  | 'calendar'
  | 'notes'
  | 'my_files'
  | 'play_store'
  | 'galaxy_store'
  | 'chrome'
  | 'youtube'
  | 'chrome_tube' // The custom hybrid app combining Chrome + YouTube!
  | 'package_installer'
  | 'python_academy'
  | 'facebook';

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarColor: string;
}

export interface CallRecord {
  id: string;
  contactName: string;
  phone: string;
  timestamp: string;
  type: 'incoming' | 'outgoing' | 'missed';
  duration?: string;
}

export interface MessageThread {
  id: string;
  contactName: string;
  phone: string;
  avatarColor: string;
  messages: {
    id: string;
    sender: 'user' | 'contact';
    text: string;
    timestamp: string;
  }[];
}

export interface GalleryPhoto {
  id: string;
  url: string;
  timestamp: string;
  zoomLevel: string;
  filter?: string;
  title: string;
}

export interface SamsungNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  sPenDrawing?: string; // Base64 canvas data or simple path description
}

export interface ClockAlarm {
  id: string;
  time: string;
  label: string;
  enabled: boolean;
  days: string[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  category: 'work' | 'personal' | 'reminders';
}

export interface ChromeTab {
  id: string;
  url: string;
  title: string;
  icon: string;
  history: string[];
  historyIndex: number;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  channel: string;
  views: string;
  time: string;
  duration: string;
  likes: string;
  description: string;
  comments: { author: string; text: string }[];
}

export interface InstalledApk {
  id: string;
  name: string;
  packageName: string;
  version: string;
  description: string;
  iconCode: string; // Tailwind emoji code or name
  status: 'installed' | 'not_installed';
}
