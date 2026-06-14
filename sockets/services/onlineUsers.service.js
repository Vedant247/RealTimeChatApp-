/**
 * In-memory store of connected users (single-server).
 * For horizontal scaling, replace with Redis adapter + shared store.
 */
class OnlineUsersService {
  constructor() {
    /** @type {Map<string, Set<string>>} userId -> socketIds */
    this.socketsByUserId = new Map();
    /** @type {Map<string, { userId: string, socketId: string, name: string, email: string, profilePic: string|null, connectedAt: string }>} */
    this.usersBySocketId = new Map();
  }

  /**
   * @param {{ id: string, name: string, email: string, profilePic?: string|null }} user
   */
  add(user, socketId) {
    const userId = user.id;
    const payload = {
      userId,
      socketId,
      name: user.name,
      email: user.email,
      profilePic: user.profilePic ?? null,
      connectedAt: new Date().toISOString(),
    };

    if (!this.socketsByUserId.has(userId)) {
      this.socketsByUserId.set(userId, new Set());
    }

    this.socketsByUserId.get(userId).add(socketId);
    this.usersBySocketId.set(socketId, payload);

    const isFirstConnection = this.socketsByUserId.get(userId).size === 1;

    return { payload, isFirstConnection };
  }

  remove(socketId) {
    const record = this.usersBySocketId.get(socketId);
    if (!record) {
      return { removed: false };
    }

    const { userId } = record;
    this.usersBySocketId.delete(socketId);

    const sockets = this.socketsByUserId.get(userId);
    if (sockets) {
      sockets.delete(socketId);
      if (sockets.size === 0) {
        this.socketsByUserId.delete(userId);
      }
    }

    const isLastConnection = !this.socketsByUserId.has(userId);

    return { removed: true, userId, record, isLastConnection };
  }

  isOnline(userId) {
    return this.socketsByUserId.has(userId);
  }

  getOnlineUsers() {
    const seen = new Map();

    for (const record of this.usersBySocketId.values()) {
      if (!seen.has(record.userId)) {
        seen.set(record.userId, {
          userId: record.userId,
          name: record.name,
          email: record.email,
          profilePic: record.profilePic,
          connectedAt: record.connectedAt,
        });
      }
    }

    return [...seen.values()];
  }

  getOnlineCount() {
    return this.socketsByUserId.size;
  }
}

module.exports = new OnlineUsersService();
