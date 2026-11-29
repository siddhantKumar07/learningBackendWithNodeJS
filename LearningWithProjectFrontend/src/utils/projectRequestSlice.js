import { createSlice } from "@reduxjs/toolkit";

const projectRequestSlice = createSlice({
  name: "projectRequests",
  initialState: {
    myRequests: [],
    projectRequests: [], // requests for a specific project (owner view)
    loading: false,
  },
  reducers: {
    setMyRequests: (state, action) => { state.myRequests = action.payload; },
    setProjectRequests: (state, action) => { state.projectRequests = action.payload; },
    addMyRequest: (state, action) => { state.myRequests.unshift(action.payload); },
    updateRequestStatus: (state, action) => {
      const { requestId, status } = action.payload;
      const req = state.myRequests.find((r) => r._id === requestId);
      if (req) req.status = status;
      const pReq = state.projectRequests.find((r) => r._id === requestId);
      if (pReq) pReq.status = status;
    },
    removeRequest: (state, action) => {
      state.myRequests = state.myRequests.filter((r) => r._id !== action.payload);
      state.projectRequests = state.projectRequests.filter((r) => r._id !== action.payload);
    },
    setRequestLoading: (state, action) => { state.loading = action.payload; },
  },
});

export const {
  setMyRequests, setProjectRequests, addMyRequest, updateRequestStatus,
  removeRequest, setRequestLoading,
} = projectRequestSlice.actions;

export default projectRequestSlice.reducer;
