import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchAnalytics = createAsyncThunk('data/analytics', async () => (await api.get('/analytics/summary')).data);
export const fetchContacts = createAsyncThunk('data/contacts', async (params?: { search?: string; group?: string }) =>
  (await api.get('/contacts', { params })).data);
export const fetchTemplates = createAsyncThunk('data/templates', async () => (await api.get('/templates')).data);
export const fetchCampaigns = createAsyncThunk('data/campaigns', async () => (await api.get('/campaigns')).data);

const campaignDataSlice = createSlice({
  name: 'campaignData',
  initialState: {
    analytics: null as any,
    contacts: [] as any[],
    templates: [] as any[],
    campaigns: [] as any[],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalytics.fulfilled, (s, a) => { s.analytics = a.payload; })
      .addCase(fetchContacts.fulfilled, (s, a) => { s.contacts = a.payload; })
      .addCase(fetchTemplates.fulfilled, (s, a) => { s.templates = a.payload; })
      .addCase(fetchCampaigns.fulfilled, (s, a) => { s.campaigns = a.payload; });
  },
});

export default campaignDataSlice.reducer;
