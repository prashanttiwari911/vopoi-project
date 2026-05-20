import api from '@/lib/axios';
import type {
  ApiResponse, User, Poll, Vote, DashboardStats,
  PollFilters, CreatePollPayload, CastVotePayload,
} from '@/types';

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authApi = {
  sendOTP: (email: string) =>
    api.post<ApiResponse>('/auth/send-otp', { email }),

  verifyOTP: (email: string, otp: string, name?: string) =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/verify-otp', { email, otp, name }),

  guestLogin: () =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/guest'),

  logout: () =>
    api.post<ApiResponse>('/auth/logout'),

  getProfile: () =>
    api.get<ApiResponse<User>>('/auth/profile'),

  updateProfile: (data: Partial<Pick<User, 'name' | 'bio' | 'avatar'>>) =>
    api.patch<ApiResponse<User>>('/auth/profile', data),
};

// ── Polls API ─────────────────────────────────────────────────────────────────
export const pollsApi = {
  list: (filters?: PollFilters) =>
    api.get<ApiResponse<Poll[]>>('/polls', { params: filters }),

  getById: (id: string) =>
    api.get<ApiResponse<Poll>>(`/polls/${id}`),

  getByShareCode: (code: string) =>
    api.get<ApiResponse<Poll>>(`/polls/share/${code}`),

  create: (payload: CreatePollPayload) =>
    api.post<ApiResponse<Poll>>('/polls', payload),

  update: (id: string, payload: Partial<CreatePollPayload>) =>
    api.put<ApiResponse<Poll>>(`/polls/${id}`, payload),

  delete: (id: string) =>
    api.delete<ApiResponse>(`/polls/${id}`),

  updateStatus: (id: string, status: string) =>
    api.patch<ApiResponse<Poll>>(`/polls/${id}/status`, { status }),

  getUserPolls: () =>
    api.get<ApiResponse<Poll[]>>('/polls/my'),
};

// ── Votes API ─────────────────────────────────────────────────────────────────
export const votesApi = {
  cast: (pollId: string, payload: CastVotePayload) =>
    api.post<ApiResponse<Vote>>(`/votes/${pollId}`, payload),

  getResults: (pollId: string) =>
    api.get<ApiResponse<Poll>>(`/votes/${pollId}/results`),

  getUserVote: (pollId: string) =>
    api.get<ApiResponse<Vote | null>>(`/votes/${pollId}/my`),
};

// ── Analytics API ─────────────────────────────────────────────────────────────
export const analyticsApi = {
  dashboard: () =>
    api.get<ApiResponse<DashboardStats>>('/analytics/dashboard'),

  getPollAnalytics: (pollId: string) =>
    api.get<ApiResponse>(`/analytics/poll/${pollId}`),
};

// ── Admin API ─────────────────────────────────────────────────────────────────
export const adminApi = {
  listUsers: (page = 1, limit = 20) =>
    api.get<ApiResponse<User[]>>('/admin/users', { params: { page, limit } }),

  banUser: (userId: string) =>
    api.patch<ApiResponse>(`/admin/users/${userId}/ban`),

  unbanUser: (userId: string) =>
    api.patch<ApiResponse>(`/admin/users/${userId}/unban`),

  deleteUser: (userId: string) =>
    api.delete<ApiResponse>(`/admin/users/${userId}`),

  listPolls: (filters?: PollFilters) =>
    api.get<ApiResponse<Poll[]>>('/admin/polls', { params: filters }),

  deletePoll: (pollId: string) =>
    api.delete<ApiResponse>(`/admin/polls/${pollId}`),
};
