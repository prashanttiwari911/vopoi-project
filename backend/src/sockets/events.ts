/**
 * Typed Socket.IO event names — shared between server and client
 * Import this file on the frontend too to keep events in sync
 */
export const SOCKET_EVENTS = {
  // Client → Server
  JOIN_POLL: 'join-poll',
  LEAVE_POLL: 'leave-poll',
  CAST_VOTE: 'cast-vote',

  // Server → Client
  VOTE_UPDATE: 'vote-update',       // Broadcast new poll results
  ACTIVE_USERS: 'active-users',     // Live participant count
  POLL_CLOSED: 'poll-closed',       // Poll expired/deactivated
  ERROR: 'socket-error',
} as const;

export type SocketEvent = typeof SOCKET_EVENTS[keyof typeof SOCKET_EVENTS];