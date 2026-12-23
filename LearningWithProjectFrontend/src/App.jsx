import React from "react";
import LandingPage from "./pages/LandingPage.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Profile from "./pages/Profile.jsx";
import { Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./utils/appStore.js";
import Feed from "./pages/Feed.jsx";
import Chat from "./pages/Chat.jsx";
import PendingConnection from "./pages/PendingConnections.jsx";
import ChatSection from "./components/ChatSection.jsx";
import Connections from "./pages/Connection.jsx";
import DescChat from "./components/DescChat.jsx";
import { Toaster } from "react-hot-toast";
import ExploreProjects from "./pages/ExploreProjects.jsx";
import CreateProject from "./pages/CreateProject.jsx";
import ProjectDetails from "./pages/ProjectDetails.jsx";
import EditProject from "./pages/EditProject.jsx";
import ProjectManage from "./pages/ProjectManage.jsx";
import MyProjects from "./pages/MyProjects.jsx";
import ProjectWorkspace from "./pages/ProjectWorkspace.jsx";
import WorkspaceOverview from "./components/workspace/WorkspaceOverview.jsx";
import WorkspaceTeam from "./components/workspace/WorkspaceTeam.jsx";
import WorkspaceChat from "./components/workspace/WorkspaceChat.jsx";
import WorkspaceTasks from "./components/workspace/WorkspaceTasks.jsx";
import MyTasks from "./pages/MyTasks.jsx";

const App = () => {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: "#0A0C11",
            color: "#F1F4F9",
            border: "1px solid #222634",
            borderRadius: "12px",
            fontSize: "12px",
            fontFamily: "Manrope, sans-serif",
            fontWeight: "500",
            padding: "10px 14px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
          },
          success: {
            iconTheme: {
              primary: "#22C55E",
              secondary: "#0A0C11",
            },
            style: {
              borderColor: "rgba(34, 197, 94, 0.35)",
            },
          },
          error: {
            duration: 4500,
            iconTheme: {
              primary: "#EF4444",
              secondary: "#0A0C11",
            },
            style: {
              borderColor: "rgba(239, 68, 68, 0.35)",
            },
          },
        }}
      />

      <Provider store={store}>
        <Routes>
          {/* Public Marketing Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Authenticated Application Layout */}
          <Route element={<Home />}>
            <Route path="/dashboard" element={<Feed />} />
            <Route path="/projects" element={<ExploreProjects />} />
            <Route path="/projects/create" element={<CreateProject />} />
            <Route path="/projects/:projectId" element={<ProjectDetails />} />
            <Route path="/projects/:projectId/edit" element={<EditProject />} />
            <Route path="/projects/:projectId/manage" element={<ProjectManage />} />
            <Route path="/projects/:projectId/workspace" element={<ProjectWorkspace />}>
              <Route index element={<WorkspaceOverview />} />
              <Route path="overview" element={<WorkspaceOverview />} />
              <Route path="team" element={<WorkspaceTeam />} />
              <Route path="chat" element={<WorkspaceChat />} />
              <Route path="tasks" element={<WorkspaceTasks />} />
            </Route>
            <Route path="/my-projects" element={<MyProjects />} />
            <Route path="/my-tasks" element={<MyTasks />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/connections" element={<Connections />} />
            <Route path="/pendingConnections" element={<PendingConnection />} />
            <Route path="/chat" element={<Chat />}>
              <Route index element={<DescChat />} />
              <Route path=":id" element={<ChatSection />} />
            </Route>
          </Route>

          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </Provider>
    </>
  );
};

export default App;
