export enum VideoStyle {
  ROBLOX = 'ROBLOX',
  MINECRAFT = 'MINECRAFT',
  REALISTIC = 'REALISTIC'
}

export interface GeneratedVideo {
  uri: string;
  prompt: string;
  style: VideoStyle;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  images?: string[]; // base64
  sources?: Array<{ title: string; uri: string }>;
}

export enum AppTab {
  VIDEO_GEN = 'VIDEO_GEN',
  IMAGE_EDIT = 'IMAGE_EDIT'
}

export interface VideoConfig {
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p'; // Veo fast supports these
}

// Window extension for AI Studio
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}
