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

export type RealRecipeKind =
  | '오픈소스 레포'
  | '공식 쿡북'
  | '실무자 레시피'
  | '워크플로우 템플릿';

export interface RealRecipe {
  title: string;
  author: string;
  kind: RealRecipeKind;
  year: string;
  summary: string;
  url: string;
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
  realRecipes?: RealRecipe[];
  invariants: string[];
  gotcha: string;
}
