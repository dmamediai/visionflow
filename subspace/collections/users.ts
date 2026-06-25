export interface User {
  id: string; // clerk_user_id
  email: string;
  name: string;
  avatar?: string;
  createdAt: number; // timestamp
  updatedAt: number;
}

export const usersSchema = {
  name: 'users',
  properties: {
    id: { type: 'string', description: 'Clerk User ID (primary key)' },
    email: { type: 'string', description: 'User email address' },
    name: { type: 'string', description: 'User full name' },
    avatar: { type: 'string', description: 'Avatar URL' },
    createdAt: { type: 'number', description: 'Creation timestamp' },
    updatedAt: { type: 'number', description: 'Last update timestamp' },
  },
  required: ['id', 'email', 'name'],
  indexes: [
    { name: 'idx_user_email', fields: ['email'], unique: true },
  ],
};
