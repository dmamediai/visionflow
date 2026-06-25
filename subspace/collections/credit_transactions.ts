export type TransactionType = 'purchase' | 'usage' | 'refund' | 'bonus';

export interface TransactionMetadata {
  provider?: string;
  model?: string;
  reason?: string;
}

export interface CreditTransaction {
  id: string;
  workspaceId: string;
  type: TransactionType;
  amount: number; // positive for credit, negative for debit
  generationId?: string;
  description: string;
  metadata: TransactionMetadata;
  balanceBefore: number;
  balanceAfter: number;
  createdAt: number;
}

export const creditTransactionsSchema = {
  name: 'credit_transactions',
  properties: {
    id: { type: 'string', description: 'Transaction ID' },
    workspaceId: { type: 'string', description: 'Workspace ID' },
    type: {
      type: 'string',
      enum: ['purchase', 'usage', 'refund', 'bonus'],
      description: 'Transaction type',
    },
    amount: { type: 'number', description: 'Credit amount (can be negative)' },
    generationId: { type: 'string', description: 'Related generation ID' },
    description: { type: 'string', description: 'Transaction description' },
    metadata: {
      type: 'object',
      properties: {
        provider: { type: 'string' },
        model: { type: 'string' },
        reason: { type: 'string' },
      },
    },
    balanceBefore: { type: 'number', description: 'Balance before transaction' },
    balanceAfter: { type: 'number', description: 'Balance after transaction' },
    createdAt: { type: 'number' },
  },
  required: [
    'id',
    'workspaceId',
    'type',
    'amount',
    'description',
    'balanceBefore',
    'balanceAfter',
  ],
  indexes: [
    { name: 'idx_credit_transaction_workspace_id', fields: ['workspaceId'] },
    { name: 'idx_credit_transaction_created_at', fields: ['createdAt'] },
  ],
};
