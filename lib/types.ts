export interface TranscriptChunk {
  text: string;
  startTime: number;
  endTime: number;
  chunkIndex: number;
}

export interface VideoMetadata {
  title: string;
  duration: number;
  channelName: string;
  thumbnailUrl: string;
  videoId: string;
}

export interface OutlineSection {
  title: string;
  startTime: number;
  summary: string;
  chunkIndices: number[];
}

export interface Outline {
  sections: OutlineSection[];
}

export interface Flashcard {
  front: string;
  back: string;
  sourceTimestamp: number;
  chunkIndex: number;
}

export interface PracticeQuestion {
  type: "mcq" | "short" | "essay";
  question: string;
  options?: string[];
  modelAnswer: string;
  rubric: string;
  sourceTimestamps: number[];
}

export interface ConceptNode {
  id: string;
  label: string;
  definition: string;
  firstMentionedAt: number;
  chunkIndex: number;
}

export interface ConceptEdge {
  source: string;
  target: string;
  relationship: string;
}

export interface ConfusionSpot {
  timestamp: number;
  text: string;
  reason: string;
}

export interface StudyScheduleDay {
  date: string;
  cardIndices: number[];
}

export interface StudySchedule {
  examDate: string;
  days: StudyScheduleDay[];
}

export interface ProcessingState {
  stage: string;
  agentName: string;
  progress: number;
  message: string;
}
