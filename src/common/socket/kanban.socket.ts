// src/common/socket/kanban.socket.ts
import { Namespace, Socket } from "socket.io";

export class KanbanSocket {
  public static handle(nsp: Namespace): void {
    nsp.on("connection", (socket: Socket) => {
      //   console.log(`📋 User connected to Kanban Namespace: ${socket.id}`);

      // When a user opens a specific project board, join that project's room
      socket.on("join_project_board", (projectId: number) => {
        const roomName = `project_${projectId}`;
        socket.join(roomName);
        // console.log(`🚪 Socket ${socket.id} joined Kanban Room: ${roomName}`);
      });

      // When a user leaves the board or closes the tab, they leave automatically
      socket.on("leave_project_board", (projectId: number) => {
        const roomName = `project_${projectId}`;
        socket.leave(roomName);
        // console.log(`🏃 Socket ${socket.id} left Kanban Room: ${roomName}`);
      });
    });
  }
}
