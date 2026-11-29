import { createSlice } from "@reduxjs/toolkit";

const projectSlice = createSlice({
  name: "projects",
  initialState: {
    exploreFeed: [],
    total: 0,
    page: 1,
    hasMore: true,
    myProjects: [],
    joinedProjects: [],
    currentProject: null,
    recommended: [],
    bookmarked: [],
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
    },
    appendExploreFeed: (state, action) => {
      const existingIds = new Set(state.exploreFeed.map((p) => p._id));
      const newProjects = action.payload.projects.filter((p) => !existingIds.has(p._id));
      state.exploreFeed = [...state.exploreFeed, ...newProjects];
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.projects.length === action.payload.limit;
    },
    setMyProjects: (state, action) => { state.myProjects = action.payload; },
    setJoinedProjects: (state, action) => { state.joinedProjects = action.payload; },
    setCurrentProject: (state, action) => { state.currentProject = action.payload; },
    setRecommended: (state, action) => { state.recommended = action.payload; },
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
    },
    updateProjectInFeed: (state, action) => {
      const updated = action.payload;
      const idx = state.exploreFeed.findIndex((p) => p._id === updated._id);
      if (idx !== -1) state.exploreFeed[idx] = updated;
    },
    removeProjectFromMy: (state, action) => {
      state.myProjects = state.myProjects.filter((p) => p._id !== action.payload);
    },
    toggleBookmarkInState: (state, action) => {
      const { projectId, bookmarked } = action.payload;
      // Update in explore feed
      const feedIdx = state.exploreFeed.findIndex((p) => p._id === projectId);
      if (feedIdx !== -1) {
        // We don't store full bookmarks array in feed, just update isBookmarked flag if present
      }
      // Update bookmarked list
      if (!bookmarked) {
        state.bookmarked = state.bookmarked.filter((p) => p._id !== projectId);
      }
    },
  },
});

export const {
  setExploreFeed, appendExploreFeed, setMyProjects, setJoinedProjects,
  setCurrentProject, setRecommended, setBookmarked, setFilters, clearFilters,
  setProjectLoading, setProjectError, clearExploreFeed, updateProjectInFeed,
  removeProjectFromMy, toggleBookmarkInState,
} = projectSlice.actions;

export default projectSlice.reducer;
