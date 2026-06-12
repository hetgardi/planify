"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KanbanSocket = void 0;
class KanbanSocket {
    static handle(nsp) {
        nsp.on("connection", (socket) => {
            //   console.log(`📋 User connected to Kanban Namespace: ${socket.id}`);
            // When a user opens a specific project board, join that project's room
            socket.on("join_project_board", (projectId) => {
                const roomName = `project_${projectId}`;
                socket.join(roomName);
                // console.log(`🚪 Socket ${socket.id} joined Kanban Room: ${roomName}`);
            });
            // When a user leaves the board or closes the tab, they leave automatically
            socket.on("leave_project_board", (projectId) => {
                const roomName = `project_${projectId}`;
                socket.leave(roomName);
                // console.log(`🏃 Socket ${socket.id} left Kanban Room: ${roomName}`);
            });
        });
    }
}
exports.KanbanSocket = KanbanSocket;
