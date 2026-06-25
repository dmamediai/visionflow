// VisionFlow Studio Types

import { Team, BatchJob, WorkflowTemplate, AssetCollection, ProjectComment } from '@visionflow/shared-types';

// Analytics Types
export interface GenerationMetrics {
  totalGenerations: number;
  successfulGenerations: number;
  failedGenerations: number;
  averageProcessingTime: number;
  totalCreditsUsed: number;
  costUSD: number;
}

export interface TeamMetrics {
  totalMembers: number;
  activeMembers: number;
  generationsThisMonth: number;
  creditsUsedThisMonth: number;
}

export interface AnalyticsDashboard {
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
  generationMetrics: GenerationMetrics;
  teamMetrics: TeamMetrics;
  topProviders: Array<{
    provider: string;
    count: number;
    percentage: number;
  }>;
  topModels: Array<{
    model: string;
    count: number;
    creditsUsed: number;
  }>;
  dailyGenerations: Array<{
    date: string;
    count: number;
    credits: number;
  }>;
}

// Batch Generation Types
export interface BatchGenerationInput {
  projectId: string;
  name: string;
  type: 'image' | 'video';
  provider: string;
  model: string;
  prompts: string[];
  parameters?: Record<string, unknown>;
  scheduledFor?: Date;
  estimatedCredits?: number;
}

export interface BatchJobProgress {
  jobId: string;
  totalItems: number;
  completedItems: number;
  failedItems: number;
  percentage: number;
  estimatedTimeRemaining: number; // seconds
  status: 'draft' | 'queued' | 'processing' | 'completed' | 'failed';
}

// Team Types
export interface TeamInvite {
  id: string;
  workspaceId: string;
  teamId: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'pending' | 'accepted' | 'declined';
  invitedBy: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface TeamPermission {
  resource: string; // 'projects', 'generations', 'assets', 'settings'
  action: 'create' | 'read' | 'update' | 'delete' | 'manage';
  role: 'owner' | 'admin' | 'editor' | 'viewer';
}

// Asset Library Types
export interface AssetLibraryFilter {
  type?: 'image' | 'video' | 'audio' | 'file';
  source?: 'upload' | 'generation' | 'external';
  tags?: string[];
  sortBy?: 'name' | 'date' | 'size' | 'usage';
  order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface AssetStatistics {
  totalAssets: number;
  totalSizeGB: number;
  assetsByType: Record<string, number>;
  recentAssets: Array<{
    id: string;
    name: string;
    type: string;
    createdAt: Date;
  }>;
  mostUsedAssets: Array<{
    id: string;
    name: string;
    usedCount: number;
  }>;
}

// Collaboration Types
export interface ProjectThread {
  id: string;
  projectId: string;
  subject: string;
  comments: ProjectComment[];
  participants: string[];
  resolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectActivity {
  id: string;
  projectId: string;
  action: string;
  actor: string;
  details: Record<string, unknown>;
  timestamp: Date;
}

// Studio Dashboard
export interface StudioDashboard {
  workspace: {
    id: string;
    name: string;
    tier: 'free' | 'pro' | 'enterprise';
    creditsRemaining: number;
  };
  recentProjects: Array<{
    id: string;
    name: string;
    lastModified: Date;
    generationCount: number;
  }>;
  currentBatchJobs: BatchJobProgress[];
  teamStats: TeamMetrics;
  analyticsSnapshot: GenerationMetrics;
}

// Workflow Template Types
export interface TemplateCategory {
  name: string;
  description: string;
  icon: string;
  templates: WorkflowTemplate[];
}

export interface TemplateFeatured {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: string;
  rating: number;
  downloads: number;
}
