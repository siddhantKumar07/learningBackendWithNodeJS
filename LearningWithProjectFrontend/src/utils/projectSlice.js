import { createSlice } from "@reduxjs/toolkit";

const mergeUpdatedProject = (existing, updated) => ({
  ...existing,
  ...updated,
  isBookmarked:
    typeof existing.isBookmarked === "boolean"
      ? existing.isBookmarked
      : updated.isBookmarked,
  isOwner:
    typeof existing.isOwner === "boolean" ? existing.isOwner : updated.isOwner,
  isMember:
    typeof existing.isMember === "boolean" ? existing.isMember : updated.isMember,
});

const applyProjectUpdateEverywhere = (state, updated, extraFlags = {}) => {
  if (!updated?._id) return;
  const targetId = String(updated._id);
  const lists = [
    "exploreFeed",
    "recommended",
    "myProjects",
    "joinedProjects",
    "savedProjects",
    "bookmarked",
  ];
  lists.forEach((listKey) => {
    const arr = state[listKey];
    if (!Array.isArray(arr)) return;
    const idx = arr.findIndex((p) => String(p._id) === targetId);
    if (idx !== -1) {
      arr[idx] = { ...mergeUpdatedProject(arr[idx], updated), ...extraFlags };
    }
  });
  if (state.currentProject && String(state.currentProject._id) === targetId) {
    state.currentProject = {
      ...mergeUpdatedProject(state.currentProject, updated),
      ...extraFlags,
    };
  }
};

const projectSlice = createSlice({
  name: "projects",
  initialState: {
    exploreFeed: [],
    total: 0,
    page: 1,
    hasMore: true,
    myProjects: [],
    joinedProjects: [],
    myRequests: [],
    savedProjects: [],
    currentProject: null,
    recommended: [],
    bookmarked: [],
    // Cache tracking flags to prevent redundant network calls when switching tabs
    exploreLoaded: false,
    recommendedLoaded: false,
    myProjectsLoaded: false,
    joinedProjectsLoaded: false,
    myRequestsLoaded: false,
    savedProjectsLoaded: false,
    filters: {
      q: "",
      category: "",
      status: "",
      lookingForCollaborators: false,
      sort: "latest",
    },
    loading: false,
    error: null,
  },
  reducers: {
    setExploreFeed: (state, action) => {
      state.exploreFeed = action.payload.projects;
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.projects.length === action.payload.limit;
      state.exploreLoaded = true;
    },
    appendExploreFeed: (state, action) => {
      const existingIds = new Set(state.exploreFeed.map((p) => p._id));
      const newProjects = action.payload.projects.filter((p) => !existingIds.has(p._id));
      state.exploreFeed = [...state.exploreFeed, ...newProjects];
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.projects.length === action.payload.limit;
      state.exploreLoaded = true;
    },
    setMyProjects: (state, action) => {
      state.myProjects = action.payload;
      state.myProjectsLoaded = true;
    },
    setJoinedProjects: (state, action) => {
      state.joinedProjects = action.payload;
      state.joinedProjectsLoaded = true;
    },
    setMyRequests: (state, action) => {
      state.myRequests = action.payload;
      state.myRequestsLoaded = true;
    },
    setSavedProjects: (state, action) => {
      state.savedProjects = action.payload;
      state.savedProjectsLoaded = true;
    },
    setCurrentProject: (state, action) => { state.currentProject = action.payload; },
    setRecommended: (state, action) => {
      state.recommended = action.payload;
      state.recommendedLoaded = true;
    },
    setBookmarked: (state, action) => { state.bookmarked = action.payload; },
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => {
      state.filters = { q: "", category: "", status: "", lookingForCollaborators: false, sort: "latest" };
    },
    setProjectLoading: (state, action) => { state.loading = action.payload; },
    setProjectError: (state, action) => { state.error = action.payload; },
    clearExploreFeed: (state) => {
      state.exploreFeed = [];
      state.total = 0;
      state.page = 1;
      state.hasMore = true;
      state.exploreLoaded = false;
    },
    invalidateProjectCache: (state) => {
      state.exploreLoaded = false;
      state.myProjectsLoaded = false;
      state.joinedProjectsLoaded = false;
      state.myRequestsLoaded = false;
      state.savedProjectsLoaded = false;
      state.recommendedLoaded = false;
    },
    updateProjectInFeed: (state, action) => {
      applyProjectUpdateEverywhere(state, action.payload);
    },
    handleProjectAcceptedInState: (state, action) => {
      const { project, projectId, requestId } = action.payload || {};
      const pid = String(project?._id || projectId || "");

      if (Array.isArray(state.myRequests)) {
        state.myRequests = state.myRequests.map((req) => {
          const matchesId = requestId && String(req._id) === String(requestId);
          const matchesProj =
            pid && String(req.project?._id || req.project) === pid && req.status === "pending";
          return matchesId || matchesProj ? { ...req, status: "accepted" } : req;
        });
      }

      if (project) {
        if (state.joinedProjectsLoaded) {
          const exists = state.joinedProjects.some((p) => String(p._id) === pid);
          if (exists) {
            state.joinedProjects = state.joinedProjects.map((p) =>
              String(p._id) === pid ? mergeUpdatedProject(p, project) : p
            );
          } else {
            state.joinedProjects.unshift(project);
          }
        }
        applyProjectUpdateEverywhere(state, project, { isMember: true });
      } else {
        state.joinedProjectsLoaded = false;
      }
    },
    handleProjectRejectedInState: (state, action) => {
      const { projectId, requestId } = action.payload || {};
      const pid = String(projectId || "");
      if (Array.isArray(state.myRequests)) {
        state.myRequests = state.myRequests.map((req) => {
          const matchesId = requestId && String(req._id) === String(requestId);
          const matchesProj =
            pid && String(req.project?._id || req.project) === pid && req.status === "pending";
          return matchesId || matchesProj ? { ...req, status: "rejected" } : req;
        });
      }
    },
    handleProjectRemovedInState: (state, action) => {
      const { project, projectId } = action.payload || {};
      const pid = String(project?._id || projectId || "");
      if (pid) {
        state.joinedProjects = state.joinedProjects.filter((p) => String(p._id) !== pid);
      }
      if (project) {
        applyProjectUpdateEverywhere(state, project, { isMember: false });
      } else {
        state.exploreLoaded = false;
      }
    },
    incrementPendingRequestInMyProjects: (state, action) => {
      const pid = String(action.payload?.projectId || "");
      if (!pid || !Array.isArray(state.myProjects)) return;
      const idx = state.myProjects.findIndex((p) => String(p._id) === pid);
      if (idx !== -1) {
        state.myProjects[idx].pendingRequestCount =
          (state.myProjects[idx].pendingRequestCount || 0) + 1;
      }
    },
    removeProjectFromMy: (state, action) => {
      state.myProjects = state.myProjects.filter((p) => p._id !== action.payload);
    },
    toggleBookmarkInState: (state, action) => {
      const { projectId, bookmarked } = action.payload;
      // Update in explore feed
      const feedIdx = state.exploreFeed.findIndex((p) => p._id === projectId);
      if (feedIdx !== -1) {
        state.exploreFeed[feedIdx].isBookmarked = bookmarked;
      }
      // Update bookmarked list
      if (!bookmarked) {
        state.bookmarked = state.bookmarked.filter((p) => p._id !== projectId);
        state.savedProjects = state.savedProjects.filter((p) => p._id !== projectId);
      }
    },
  },
});

export const {
  setExploreFeed, appendExploreFeed, setMyProjects, setJoinedProjects,
  setMyRequests, setSavedProjects,
  setCurrentProject, setRecommended, setBookmarked, setFilters, clearFilters,
  setProjectLoading, setProjectError, clearExploreFeed, invalidateProjectCache,
  updateProjectInFeed, handleProjectAcceptedInState, handleProjectRejectedInState,
  handleProjectRemovedInState, incrementPendingRequestInMyProjects,
  removeProjectFromMy, toggleBookmarkInState,
} = projectSlice.actions;

export default projectSlice.reducer;
