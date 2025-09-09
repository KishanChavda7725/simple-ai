import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { searchGemini, getSearch } from "../api";
import { SearchResult, SearchRequest } from "../../interface/search.interface";

export const fetchSearchResult = createAsyncThunk(
  "search/fetchSearchResult",
  async (request: SearchRequest) => {
    const res = await searchGemini(request);
    if (res?.data) return res.data;
    throw new Error("No data received");
  }
);

// Async thunk for fetching search result by chatId
export const fetchSearchByChatId = createAsyncThunk(
  "search/fetchSearchByChatId",
  async (chatId: string) => {
    const res = await getSearch(chatId);
    return res || null;
  }
);

interface SearchState {
  results: SearchResult[];
  searchLoading: boolean;
  searchError: string | null;
  currentChatId: string | null;
}

const initialState: SearchState = {
  results: [],
  searchLoading: false,
  searchError: null,
  currentChatId: null,
};

const searchSlice = createSlice({
  name: "search",
  initialState,
  reducers: {
    clearResults: (state) => {
      state.results = [];
    },
    setCurrentChatId: (state, action: PayloadAction<string>) => {
      state.currentChatId = action.payload;
    },
    clearCurrentChatId: (state) => {
      state.currentChatId = null;
      state.results = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSearchResult.pending, (state) => {
        state.searchLoading = true;
        state.searchError = null;
      })
      .addCase(
        fetchSearchResult.fulfilled,
        (state, action: PayloadAction<SearchResult>) => {
          state.searchLoading = false;
          state.results.push(action.payload);
          // Set chatId from response if present
          if (action.payload.chatId) {
            state.currentChatId = action.payload.chatId;
          }
        }
      )
      .addCase(fetchSearchResult.rejected, (state, action) => {
        state.searchLoading = false;
        state.searchError = action.error.message || "Search failed.";
      })
      // Add cases for fetchSearchByChatId
      .addCase(fetchSearchByChatId.pending, (state) => {
        state.searchLoading = true;
        state.searchError = null;
      })
      .addCase(fetchSearchByChatId.fulfilled, (state, action) => {
        state.searchLoading = false;
        if (action.payload && action.payload.data) {
          state.results = action.payload.data;
        }
      })
      .addCase(fetchSearchByChatId.rejected, (state) => {
        state.searchLoading = false;
        state.searchError = "Failed to fetch search result.";
      });
  },
});

export const { clearResults, setCurrentChatId, clearCurrentChatId } =
  searchSlice.actions;
export default searchSlice.reducer;
