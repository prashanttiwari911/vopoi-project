import { Server as SocketIOServer, Socket } from 'socket.io';
import { SOCKET_EVENTS } from './events';
import voteService from '../services/vote.service';

// Track active users per poll: pollId → Set<socketId>
const activeUsers = new Map<string, Set<string>>();

export function registerPollSockets(io: SocketIOServer, socket: Socket) {
  /** JOIN_POLL — join a room and receive current results immediately */
  socket.on(SOCKET_EVENTS.JOIN_POLL, async (pollId: string) => {
    const room = `poll:${pollId}`;
    await socket.join(room);

    if (!activeUsers.has(pollId)) activeUsers.set(pollId, new Set());
    activeUsers.get(pollId)!.add(socket.id);

    io.to(room).emit(SOCKET_EVENTS.ACTIVE_USERS, {
      pollId,
      count: activeUsers.get(pollId)!.size,
    });

    try {
      const results = await voteService.getPollResults(pollId);
      socket.emit(SOCKET_EVENTS.VOTE_UPDATE, results);
    } catch { /* poll may not exist */ }

    console.log(`[Socket] ${socket.id} joined poll:${pollId}`);
  });

  /** LEAVE_POLL — explicit room leave */
  socket.on(SOCKET_EVENTS.LEAVE_POLL, (pollId: string) => {
    leavePoll(io, socket, pollId);
  });

  /** CAST_VOTE via socket (authenticated users only) */
  socket.on(SOCKET_EVENTS.CAST_VOTE, async (payload: { pollId: string; optionId: string }) => {
    const user = (socket as { user?: { userId: string } }).user;
    if (!user) {
      socket.emit(SOCKET_EVENTS.ERROR, { message: 'Authentication required to vote' });
      return;
    }
    try {
      await voteService.castVote(user.userId, payload.pollId, payload.optionId);
      const results = await voteService.getPollResults(payload.pollId);
      io.to(`poll:${payload.pollId}`).emit(SOCKET_EVENTS.VOTE_UPDATE, results);
    } catch (err) {
      socket.emit(SOCKET_EVENTS.ERROR, { message: (err as Error).message });
    }
  });

  /** On disconnect: clean up all rooms */
  socket.on('disconnect', () => {
    for (const [pollId, users] of activeUsers.entries()) {
      if (users.has(socket.id)) leavePoll(io, socket, pollId);
    }
  });
}

function leavePoll(io: SocketIOServer, socket: Socket, pollId: string) {
  socket.leave(`poll:${pollId}`);
  activeUsers.get(pollId)?.delete(socket.id);
  io.to(`poll:${pollId}`).emit(SOCKET_EVENTS.ACTIVE_USERS, {
    pollId,
    count: activeUsers.get(pollId)?.size ?? 0,
  });
  console.log(`[Socket] ${socket.id} left poll:${pollId}`);
}