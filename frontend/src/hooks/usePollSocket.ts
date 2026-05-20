'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/auth.store';
import type { Socket } from 'socket.io-client';
import type { Poll, PollOption, SocketVoteUpdate, SocketActiveUsers } from '@/types';

interface UsePollSocketOptions {
  pollId: string;
  initialPoll?: Poll;
  onVoteUpdate?: (update: SocketVoteUpdate) => void;
}

interface UsePollSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  activeUsers: number;
  options: PollOption[];
  totalVotes: number;
  castVote: (optionId: string) => void;
}

export function usePollSocket({
  pollId,
  initialPoll,
  onVoteUpdate,
}: UsePollSocketOptions): UsePollSocketReturn {
  const { token } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeUsers, setActiveUsers] = useState(0);
  const [options, setOptions] = useState<PollOption[]>(initialPoll?.options ?? []);
  const [totalVotes, setTotalVotes] = useState(initialPoll?.totalVotes ?? 0);

  useEffect(() => {
    const socket = connectSocket(token ?? undefined);
    socketRef.current = socket;

    const onConnect = () => {
      setIsConnected(true);
      socket.emit('join-poll', pollId);
    };

    const onDisconnect = () => setIsConnected(false);

    const onVoteUpdate = (data: SocketVoteUpdate) => {
      if (data.pollId !== pollId) return;
      setOptions(data.options);
      setTotalVotes(data.totalVotes);
      onVoteUpdate?.(data);
    };

    const onActiveUsers = (data: SocketActiveUsers) => {
      if (data.pollId === pollId) setActiveUsers(data.count);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('vote-update', onVoteUpdate);
    socket.on('active-users', onActiveUsers);

    if (socket.connected) {
      setIsConnected(true);
      socket.emit('join-poll', pollId);
    }

    return () => {
      socket.emit('leave-poll', pollId);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('vote-update', onVoteUpdate);
      socket.off('active-users', onActiveUsers);
    };
  }, [pollId, token]);

  const castVote = useCallback(
    (optionId: string) => {
      socketRef.current?.emit('cast-vote', { pollId, optionId });
    },
    [pollId]
  );

  return { socket: socketRef.current, isConnected, activeUsers, options, totalVotes, castVote };
}
