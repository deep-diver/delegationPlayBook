export interface ArchStage {
  step: string;
  title: string;
  detail: string;
  tone: 'neutral' | 'ai' | 'gate' | 'human';
}

export interface StackTrack {
  label: string;
  summary: string;
  tools: string[];
  howItWorks: string[];
}

export interface ArchBlueprint {
  id: string;
  chapter: number;
  caseRef: string;
  title: string;
  teaser: string;
  pipeline: ArchStage[];
  tracks: [StackTrack, StackTrack];
  invariants: string[];
  gotcha: string;
}
