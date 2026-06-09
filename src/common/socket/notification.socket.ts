// src/common/socket/notification.socket.ts
import { Namespace, Socket } from "socket.io";

export class NotificationSocket {
  // Maps userId -> socketId globally for notifications
  private static userSockets = new Map<number, string>();

  public static handle(nsp: Namespace): void {
    nsp.on("connection", (socket: Socket) => {
      //   console.log(`🔔 User connected to Notification Namespace: ${socket.id}`);

      // Register user on login
      socket.on("register_notification_user", (userId: number) => {
        this.userSockets.set(userId, socket.id);
        // console.log(`👤 User ${userId} registered for global notifications.`);
      });

      socket.on("disconnect", () => {
        for (const [userId, socketId] of this.userSockets.entries()) {
          if (socketId === socket.id) {
            this.userSockets.delete(userId);
            // console.log(`🔌 User ${userId} disconnected from notifications.`);
            break;
          }
        }
      });
    });
  }

  // Send a specific notification type to a single user
  public static sendToUser(userId: number, event: string, data: any): void {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      // Access the namespace directly from the socket instance or pass it
      // For now, we will link it cleanly via the Manager below
    }
  }

  // Reusable getter to export the map safely to the manager
  public static getUserSockets() {
    return this.userSockets;
  }
}
