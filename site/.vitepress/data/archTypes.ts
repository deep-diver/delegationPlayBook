export interface ArchStage {
  step: string;
  title: string;
  detail: string;
  protocol?: string;
  tone: 'neutral' | 'ai' | 'gate' | 'human';
}

export interface StackTrack {
  label: string;
  summary: string;
  tools: string[];
  howItWorks: string[];
}

export interface DeepSpecItem {
  category: 'boundary' | 'contract' | 'control';
  label: string;
  spec: string;
}

export interface ArchBlueprint {
  id: string;
  chapter: number;
  caseRef: string;
  title: string;
  teaser: string;
  updatedAt?: string;
  pipeline: ArchStage[];
  tracks: [StackTrack, StackTrack];
  deepSpec?: [DeepSpecItem, DeepSpecItem, DeepSpecItem];
  topologyImage: string;
  topologyCaption: string;
  verifyChecklist: string[];
  invariants: string[];
  gotcha: string;
}
