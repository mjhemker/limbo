// User types
export * from './types/user';

// Prompt types
export * from './types/prompt';

// Messaging types
export * from './types/messaging';

// Group types
export * from './types/group';

// Discovery types
export * from './types/discovery';

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Utility types
export type UUID = string;
export type Timestamp = Date | string;
