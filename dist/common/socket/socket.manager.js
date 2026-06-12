"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocketManager = void 0;
const socket_io_1 = require("socket.io");
const notification_socket_1 = require("./notification.socket");
const kanban_socket_1 = require("./kanban.socket");
class SocketManager {
    static initialize(server) {
        this.io = new socket_io_1.Server(server, {
            cors: { origin: "*", methods: ["GET", "POST"] },
        });
        // 1. Initialize the /notifications namespace channel
        const notificationNsp = this.io.of("/notifications");
        notification_socket_1.NotificationSocket.handle(notificationNsp);
        // 2. Initialize the /kanban namespace channel
        const kanbanNsp = this.io.of("/kanban");
        kanban_socket_1.KanbanSocket.handle(kanbanNsp);
        return this.io;
    }
    // Global helper to push workspace / project alerts to a single user
    static sendNotification(userId, event, data) {
        if (!this.io)
            return;
        const userSockets = notification_socket_1.NotificationSocket.getUserSockets();
        const socketId = userSockets.get(userId);
        if (socketId) {
            this.io.of("/notifications").to(socketId).emit(event, data);
        }
    }
    // Global helper to broadcast Kanban board shifts to everyone else on that board
    static broadcastKanbanUpdate(projectId, event, data) {
        if (!this.io)
            return;
        const roomName = `project_${projectId}`;
        this.io.of("/kanban").to(roomName).emit(event, data);
    }
}
exports.SocketManager = SocketManager;
