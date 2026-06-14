import { useEffect, useState } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '../services/socket';
import { getUsers } from '../services/userService';
import { SOCKET_EVENTS } from '../utils/socketEvents';

export function useSocket(isAuthenticated) {
  const [isConnected, setIsConnected] = useState(false);
  const [users, setUsers] = useState([]);
  const [onlineIds, setOnlineIds] = useState(new Set());
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      setIsConnected(false);
      setUsers([]);
      setOnlineIds(new Set());
      return undefined;
    }

    let cancelled = false;

    async function loadUsers() {
      setIsLoadingUsers(true);
      try {
        const list = await getUsers();
        if (!cancelled) setUsers(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Failed to load contacts:', err.response?.status, err.response?.data?.message || err.message);
        if (!cancelled) setUsers([]);
      } finally {
        if (!cancelled) setIsLoadingUsers(false);
      }
    }

    loadUsers();

    const socket = connectSocket();
    if (!socket) {
      return () => {
        cancelled = true;
      };
    }

    const syncOnlineFromList = (list) => {
      setOnlineIds(new Set((list || []).map((u) => u.userId)));
      setUsers((prev) => {
        if (prev.length === 0) return prev;
        return prev.map((user) => ({
          ...user,
          isOnline: (list || []).some((u) => u.userId === user.userId),
        }));
      });
    };

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    const onUsersOnline = ({ users: onlineList }) => {
      syncOnlineFromList(onlineList);
    };

    const onUserOnline = ({ user }) => {
      setOnlineIds((prev) => new Set(prev).add(user.userId));
      setUsers((prev) => {
        const exists = prev.some((u) => u.userId === user.userId);
        if (exists) {
          return prev.map((u) => (u.userId === user.userId ? { ...u, isOnline: true } : u));
        }
        return [...prev, { ...user, isOnline: true }];
      });
    };

    const onUserOffline = ({ userId }) => {
      setOnlineIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
      setUsers((prev) =>
        prev.map((u) => (u.userId === userId ? { ...u, isOnline: false } : u))
      );
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on(SOCKET_EVENTS.USERS_ONLINE, onUsersOnline);
    socket.on(SOCKET_EVENTS.USER_ONLINE, onUserOnline);
    socket.on(SOCKET_EVENTS.USER_OFFLINE, onUserOffline);

    if (socket.connected) {
      setIsConnected(true);
      socket.emit(SOCKET_EVENTS.USERS_GET_ONLINE);
    }

    return () => {
      cancelled = true;
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off(SOCKET_EVENTS.USERS_ONLINE, onUsersOnline);
      socket.off(SOCKET_EVENTS.USER_ONLINE, onUserOnline);
      socket.off(SOCKET_EVENTS.USER_OFFLINE, onUserOffline);
    };
  }, [isAuthenticated]);

  return { socket: getSocket(), isConnected, users, onlineIds, isLoadingUsers };
}
