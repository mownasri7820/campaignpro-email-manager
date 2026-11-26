import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem('cp_user') || 'null'),
  token: localStorage.getItem('cp_token'),
  loading: false,
  error: null,
};

export const loginUser = createAsyncThunk('auth/login', async (creds: { email: string; password: string }, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', creds);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Login failed');
  }
});

export const registerUser = createAsyncThunk('auth/register', async (data: { name: string; email: string; password: string }, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.error || 'Registration failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('cp_token');
      localStorage.removeItem('cp_user');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.loading = false;
        s.token = a.payload.token;
        s.user = a.payload.user;
        localStorage.setItem('cp_token', a.payload.token);
        localStorage.setItem('cp_user', JSON.stringify(a.payload.user));
      })
      .addCase(loginUser.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; })
      .addCase(registerUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(registerUser.fulfilled, (s, a) => {
        s.loading = false;
        s.token = a.payload.token;
        s.user = a.payload.user;
        localStorage.setItem('cp_token', a.payload.token);
        localStorage.setItem('cp_user', JSON.stringify(a.payload.user));
      })
      .addCase(registerUser.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
