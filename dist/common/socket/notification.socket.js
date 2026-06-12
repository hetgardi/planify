"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationSocket = void 0;
class NotificationSocket {
    static handle(nsp) {
        nsp.on("connection", (socket) => {
            //   console.log(`🔔 User connected to Notification Namespace: ${socket.id}`);
            // Register user on login
            socket.on("register_notification_user", (userId) => {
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
    static sendToUser(userId, event, data) {
        const socketId = this.userSockets.get(userId);
        if (socketId) {
            // Access the namespace directly from the socket instance or pass it
            // For now, we will link it cleanly via the Manager below
        }
    }
    // Reusable getter to export the map safely to the manager
    static getUserSockets() {
        return this.userSockets;
    }
}
exports.NotificationSocket = NotificationSocket;
// Maps userId -> socketId globally for notifications
NotificationSocket.userSockets = new Map();
