export interface ProjectComment {
  id: string;
  workspaceId: string;
  projectId: string;
  userId: string;
  content: string;
  mentions?: string[]; // User IDs mentioned
  attachments?: Array<{
    type: string;
    url: string;
    name?: string;
  }>;
  parentCommentId?: string; // For threaded replies
  resolved: boolean;
  createdAt: number;
  updatedAt: number;
}

export const projectCommentsSchema = {
  name: 'project_comments',
  properties: {
    id: { type: 'string', description: 'Comment ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    projectId: { type: 'string', description: 'Project ID' },
    userId: { type: 'string', description: 'User ID' },
    content: { type: 'string', description: 'Comment content' },
    mentions: {
      type: 'array',
      items: { type: 'string' },
      description: 'Mentioned user IDs',
    },
    attachments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          url: { type: 'string' },
          name: { type: 'string' },
        },
      },
    },
    parentCommentId: { type: 'string', description: 'Parent comment ID for replies' },
    resolved: { type: 'boolean', description: 'Is comment resolved' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'projectId', 'userId', 'content'],
  indexes: [
    { name: 'idx_project_comment_project_id', fields: ['projectId'] },
    { name: 'idx_project_comment_user_id', fields: ['userId'] },
    { name: 'idx_project_comment_created_at', fields: ['createdAt'] },
  ],
};
