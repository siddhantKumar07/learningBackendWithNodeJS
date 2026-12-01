import { createSlice } from "@reduxjs/toolkit";

let feedFetched = false;
export const getIsFeedFetched = () => feedFetched;

const FeedSlice = createSlice({
  name: "feed",
  initialState: [],
  reducers: {
    addFeed: (state, action) => {
      feedFetched = true;
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      if (!state.length) return incoming;
      const seen = new Set(incoming.map((u) => String(u._id)));
      const socketAdditions = state.filter((u) => !seen.has(String(u._id)));
      return [...socketAdditions, ...incoming];
    },
    upsertUserInFeed: (state, action) => {
      const user = action.payload;
      if (!user?._id) return state;
      const idx = state.findIndex((u) => String(u._id) === String(user._id));
      if (idx !== -1) {
        state[idx] = { ...state[idx], ...user };
      } else {
        // Unshift puts newly signed up user in stack without disrupting top card mid-swipe,
        // and immediately makes them active if stack was empty
        state.unshift(user);
      }
    },
    updateUserInFeed: (state, action) => {
      const user = action.payload;
      if (!user?._id) return state;
      const idx = state.findIndex((u) => String(u._id) === String(user._id));
      if (idx !== -1) {
        state[idx] = { ...state[idx], ...user };
      }
    },
    removeFeedUser: (state, action) => {
      return state.filter((user) => String(user._id) !== String(action.payload));
    },
    clearFeed: () => {
      feedFetched = false;
      return [];
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(
      (action) =>
        action.type === "user/removeUser" || action.type === "store/resetAll",
      () => {
        feedFetched = false;
        return [];
      }
    );
  },
});

export const {
  addFeed,
  upsertUserInFeed,
  updateUserInFeed,
  removeFeedUser,
  clearFeed,
} = FeedSlice.actions;
export default FeedSlice.reducer;
