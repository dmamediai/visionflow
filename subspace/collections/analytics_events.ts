export type EventType =
  | 'generation_completed'
  | 'generation_failed'
  | 'project_created'
  | 'project_deleted'
  | 'workflow_run'
  | 'asset_uploaded'
  | 'team_member_joined'
  | 'batch_job_completed';

export interface AnalyticsEvent {
  id: string;
  workspaceId: string;
  projectId?: string;
  userId: string;
  eventType: EventType;
  data: {
    resourceId?: string;
    resourceType?: string;
    duration?: number; // in ms
    creditsUsed?: number;
    cost?: number;
    status?: string;
    metadata?: Record<string, unknown>;
  };
  timestamp: number;
}

export const analyticsEventsSchema = {
  name: 'analytics_events',
  properties: {
    id: { type: 'string', description: 'Event ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    projectId: { type: 'string', description: 'Project ID' },
    userId: { type: 'string', description: 'User ID' },
    eventType: {
      type: 'string',
      enum: [
        'generation_completed',
        'generation_failed',
        'project_created',
        'project_deleted',
        'workflow_run',
        'asset_uploaded',
        'team_member_joined',
        'batch_job_completed',
      ],
    },
    data: {
      type: 'object',
      properties: {
        resourceId: { type: 'string' },
        resourceType: { type: 'string' },
        duration: { type: 'number' },
        creditsUsed: { type: 'number' },
        cost: { type: 'number' },
        status: { type: 'string' },
        metadata: { type: 'object' },
      },
    },
    timestamp: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'userId', 'eventType', 'timestamp'],
  indexes: [
    { name: 'idx_analytics_workspace_id', fields: ['workspaceId'] },
    { name: 'idx_analytics_event_type', fields: ['eventType'] },
    { name: 'idx_analytics_timestamp', fields: ['timestamp'] },
    { name: 'idx_analytics_workspace_timestamp', fields: ['workspaceId', 'timestamp'] },
  ],
};
