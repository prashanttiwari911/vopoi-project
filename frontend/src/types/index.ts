// ========================
// Shared TypeScript Types
// VoPoI – Vote & Poll of India
// ========================

// ── Auth ────────────────────────────────────────────────────────────────────
export type UserRole = 'USER' | 'ADMIN' | 'MODERATOR';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  role: UserRole;
  isVerified: boolean;
  isBanned?: boolean;
  isGuest?: boolean;
  lastLogin?: string;
  createdAt: string;
  analytics?: UserAnalytics;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ── Polls ────────────────────────────────────────────────────────────────────
export type PollStatus = 'DRAFT' | 'ACTIVE' | 'CLOSED' | 'SCHEDULED' | 'ARCHIVED';
export type PollCategory =
  | 'POLITICS' | 'SPORTS' | 'ENTERTAINMENT' | 'TECHNOLOGY'
  | 'EDUCATION' | 'HEALTH' | 'ECONOMY' | 'SOCIAL' | 'OTHER';

export interface PollOption {
  id: string;
  text: string;
  emoji?: string;
  color?: string;
  voteCount: number;
  order: number;
  percentage?: number;
}

export interface Poll {
  id: string;
  title: string;
  description?: string;
  category: PollCategory;
  status: PollStatus;
  isPublic: boolean;
  isAnonymous: boolean;
  allowMultiple: boolean;
  shareCode: string;
  totalVotes: number;
  viewCount: number;
  tags: string[];
  startsAt?: string;
  endsAt?: string;
  scheduledAt?: string;
  createdAt: string;
  updatedAt: string;
  createdById: string;
  createdBy?: Pick<User, 'id' | 'name' | 'avatar'>;
  options: PollOption[];
  analytics?: PollAnalytics;
  userVote?: string | null; // optionId the current user voted for
}

export interface CreatePollPayload {
  title: string;
  description?: string;
  category?: PollCategory;
  options: { text: string; emoji?: string; color?: string }[];
  isPublic?: boolean;
  isAnonymous?: boolean;
  allowMultiple?: boolean;
  endsAt?: string;
  scheduledAt?: string;
  tags?: string[];
}

// ── Votes ────────────────────────────────────────────────────────────────────
export interface Vote {
  id: string;
  userId: string;
  pollId: string;
  optionId: string;
  votedAt: string;
}

export interface CastVotePayload {
  optionId: string;
}

// ── Analytics ─────────────────────────────────────────────────────────────────
export interface PollAnalytics {
  id: string;
  pollId: string;
  totalVotes: number;
  uniqueVoters: number;
  peakConcurrent: number;
  avgTimeToVote?: number;
  shareCount: number;
  completionRate: number;
  hourlyDistribution: string[];
}

export interface UserAnalytics {
  id: string;
  userId: string;
  totalVotes: number;
  pollsCreated: number;
  pollsWon: number;
  streak: number;
  lastActiveAt: string;
}

export interface DashboardStats {
  totalPolls: number;
  activePolls: number;
  totalVotes: number;
  totalUsers: number;
  recentPolls: Poll[];
  topPolls: Poll[];
  votesTrend: { date: string; votes: number }[];
  categoryBreakdown: { category: string; count: number; color: string }[];
}

// ── Socket Events ─────────────────────────────────────────────────────────────
export interface SocketVoteUpdate {
  pollId: string;
  optionId: string;
  options: PollOption[];
  totalVotes: number;
}

export interface SocketActiveUsers {
  pollId: string;
  count: number;
}

// ── API ──────────────────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  pagination?: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PollFilters {
  page?: number;
  limit?: number;
  status?: PollStatus;
  category?: PollCategory;
  search?: string;
  sort?: 'newest' | 'oldest' | 'popular' | 'closing';
}
