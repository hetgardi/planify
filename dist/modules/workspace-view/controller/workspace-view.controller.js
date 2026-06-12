"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspaceViewController = void 0;
class WorkspaceViewController {
    constructor() {
        this.workspace = (req, res) => {
            res.render("./partials/index", {
                heading: "Workspace",
                content: "../workspaces/index",
            });
        };
        this.createWorkspace = (req, res) => {
            res.render("./partials/index", {
                heading: "Workspace",
                content: "../workspaces/create",
            });
        };
    }
}
exports.WorkspaceViewController = WorkspaceViewController;
