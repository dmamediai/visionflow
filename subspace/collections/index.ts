export * from './users';
export * from './workspaces';
export * from './projects';
export * from './assets';
export * from './generations';
export * from './workflows';
export * from './api_keys';
export * from './credit_transactions';

export const allCollectionsSchema = {
  users: require('./users').usersSchema,
  workspaces: require('./workspaces').workspacesSchema,
  projects: require('./projects').projectsSchema,
  assets: require('./assets').assetsSchema,
  generations: require('./generations').generationsSchema,
  workflows: require('./workflows').workflowsSchema,
  apiKeys: require('./api_keys').apiKeysSchema,
  creditTransactions: require('./credit_transactions').creditTransactionsSchema,
};
