// src/common/socket/socket.manager.ts
import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { NotificationSocket } from "./notification.socket";
import { KanbanSocket } from "./kanban.socket";

export class SocketManager {
  private static io: Server;

  public static initialize(server: HttpServer): Server {
    this.io = new Server(server, {
      cors: { origin: "*", methods: ["GET", "POST"] },
    });

    // 1. Initialize the /notifications namespace channel
    const notificationNsp = this.io.of("/notifications");
    NotificationSocket.handle(notificationNsp);

    // 2. Initialize the /kanban namespace channel
    const kanbanNsp = this.io.of("/kanban");
    KanbanSocket.handle(kanbanNsp);

    return this.io;
  }

  // Global helper to push workspace / project alerts to a single user
  public static sendNotification(
    userId: number,
    event: "new_invitation" | "comment_mention" | "project_update",
    data: any,
  ): void {
    if (!this.io) return;
    const userSockets = NotificationSocket.getUserSockets();
    const socketId = userSockets.get(userId);

    if (socketId) {
      this.io.of("/notifications").to(socketId).emit(event, data);
    }
  }

  // Global helper to broadcast Kanban board shifts to everyone else on that board
  public static broadcastKanbanUpdate(
    projectId: number,
    event: "card_moved" | "column_updated" | "task_deleted",
    data: any,
  ): void {
    if (!this.io) return;
    const roomName = `project_${projectId}`;
    this.io.of("/kanban").to(roomName).emit(event, data);
  }
}
