export type TeamRole = 'owner' | 'admin' | 'editor' | 'viewer';

export interface TeamMember {
  userId: string;
  role: TeamRole;
  joinedAt: number;
  invitedBy?: string;
}

export interface TeamSettings {
  isPublic: boolean;
  allowMemberInvite: boolean;
  defaultRole: TeamRole;
  maxMembers: number;
}

export interface Team {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  avatar?: string;
  members: TeamMember[];
  settings: TeamSettings;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export const teamsSchema = {
  name: 'teams',
  properties: {
    id: { type: 'string', description: 'Team ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    name: { type: 'string', description: 'Team name' },
    description: { type: 'string', description: 'Team description' },
    avatar: { type: 'string', description: 'Team avatar URL' },
    members: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          userId: { type: 'string' },
          role: { type: 'string', enum: ['owner', 'admin', 'editor', 'viewer'] },
          joinedAt: { type: 'number' },
          invitedBy: { type: 'string' },
        },
      },
    },
    settings: {
      type: 'object',
      properties: {
        isPublic: { type: 'boolean' },
        allowMemberInvite: { type: 'boolean' },
        defaultRole: { type: 'string' },
        maxMembers: { type: 'number' },
      },
    },
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
  },
  required: ['id', 'workspaceId', 'name', 'members'],
  indexes: [
    { name: 'idx_team_workspace_id', fields: ['workspaceId'] },
    { name: 'idx_team_created_by', fields: ['createdBy'] },
  ],
};
