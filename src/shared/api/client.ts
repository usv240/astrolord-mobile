/**
 * API client — mirrors web src/lib/api.ts but uses SecureStore instead of localStorage.
 * All API method definitions are identical to the web app so shared hooks work unchanged.
 */
import axios, { InternalAxiosRequestConfig } from 'axios';
import { storage } from './storage';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.astrolord.ai';
export const STREAM_API_BASE_URL = process.env.EXPO_PUBLIC_STREAM_API_URL || API_BASE_URL;

// Public endpoints
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Authenticated endpoints
export const authenticatedApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every authenticated request
authenticatedApi.interceptors.request.use(async (config) => {
  const token = await storage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto token refresh — identical logic to web, but uses storage adapter
let isRefreshing = false;
let failedQueue: { resolve: (t: string) => void; reject: (e: unknown) => void }[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((p) => (token ? p.resolve(token) : p.reject(error)));
  failedQueue = [];
};

const clearAuthAndSignOut = async () => {
  await storage.clearAuth();
  // Navigation reset is handled by AuthContext listening to token state
};

authenticatedApi.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status !== 401) return Promise.reject(error);
    if (original._retry) { await clearAuthAndSignOut(); return Promise.reject(error); }

    const refreshToken = await storage.getItem('refreshToken');
    if (!refreshToken) { await clearAuthAndSignOut(); return Promise.reject(error); }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token) => { original.headers.Authorization = `Bearer ${token}`; resolve(authenticatedApi(original)); },
          reject,
        });
      });
    }

    original._retry = true;
    isRefreshing = true;

    const timeoutId = setTimeout(() => {
      if (isRefreshing) { isRefreshing = false; processQueue(new Error('Token refresh timed out'), null); }
    }, 15000);

    try {
      const res = await api.post('/auth/refresh', { refresh_token: refreshToken }, { timeout: 10000 });
      const { access_token, user } = res.data;
      await storage.setItem('authToken', access_token);
      if (user) await storage.setItem('user', JSON.stringify(user));
      original.headers.Authorization = `Bearer ${access_token}`;
      processQueue(null, access_token);
      return authenticatedApi(original);
    } catch (e) {
      processQueue(e, null);
      await clearAuthAndSignOut();
      return Promise.reject(e);
    } finally {
      clearTimeout(timeoutId);
      isRefreshing = false;
    }
  }
);

// ─── API Methods (identical signatures to web app) ───────────────────────────

export const authAPI = {
  register: (email: string, password: string, name?: string, referral_code?: string) =>
    api.post('/auth/register', { email, password, name, referral_code }),
  verifyEmail: (email: string, otp: string) =>
    api.post('/auth/verify-email', { email, otp }),
  resendOtp: (email: string) =>
    api.post('/auth/resend-otp', { email }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  refreshToken: (refresh_token: string) =>
    api.post('/auth/refresh', { refresh_token }),
  getMe: () => authenticatedApi.get('/auth/me'),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, new_password: string) =>
    api.post('/auth/reset-password', { token, new_password }),
  updateProfile: (data: {
    name?: string; email_preferences?: boolean;
    astrology_mode?: 'simple' | 'technical'; astrology_system?: 'vedic' | 'western';
    preferred_language?: string;
  }) => authenticatedApi.put('/auth/profile', data),
  changePassword: (current_password: string, new_password: string) =>
    authenticatedApi.put('/auth/password', { current_password, new_password }),
  deleteAccount: () => authenticatedApi.delete('/auth/account'),
};

export const chartAPI = {
  createChart: (data: {
    name?: string; gender?: string; dob: string; time: string;
    location: { city?: string; lat?: number; lon?: number; tz?: string };
    options?: { includeAshtakavarga?: boolean; layout?: 'north' | 'south' };
  }, system = 'vedic') =>
    authenticatedApi.post(`/api/chart?system=${system}`, data),
  getMyCharts: (limit = 25) =>
    authenticatedApi.get(`/api/my/charts?limit=${limit}`),
  getMyChart: (chartId: string) =>
    authenticatedApi.get(`/api/my/charts/${chartId}`),
  deleteChart: (chartId: string) =>
    authenticatedApi.delete(`/api/my/charts/${chartId}`),
  getChartBundle: (key: string, divisionalTypes = 'D9,D10', includeDashas = true) =>
    authenticatedApi.get(`/api/chart-bundle/${key}`, {
      params: { divisional_types: divisionalTypes, include_dashas: includeDashas },
    }),
  getDashas: (key: string, refresh = false) =>
    authenticatedApi.get(`/api/dashas/${key}`, { params: { refresh } }),
  getDivisional: (key: string, dtype: string) =>
    authenticatedApi.get(`/api/divisionals/${key}/${dtype}`),
  searchCities: (query: string) =>
    authenticatedApi.get(`/api/geo/search?q=${query}`),
};

export const aiAPI = {
  createSession: (chartId: string) =>
    authenticatedApi.post('/ai/session', { chart_id: chartId }),
  listSessions: () => authenticatedApi.get('/ai/sessions'),
  updateSession: (sessionId: string, data: { title?: string; is_deleted?: boolean }) =>
    authenticatedApi.patch(`/ai/session/${sessionId}`, data),
  getSessionHistory: (sessionId: string, skip: number, limit: number) =>
    authenticatedApi.get(`/ai/session/${sessionId}/history`, { params: { skip, limit } }),
  chat: (message: string, sessionId: string, focus?: string) =>
    authenticatedApi.post('/ai/chat', { message, session_id: sessionId, focus }),

  chatStream: async (
    message: string,
    sessionId: string,
    onChunk: (chunk: string) => void,
    focus?: string,
  ): Promise<{ messageId: string; fullText: string }> => {
    const token = await storage.getItem('authToken');
    const res = await fetch(`${STREAM_API_BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message, session_id: sessionId, stream: true, focus }),
    });
    if (!res.ok) throw new Error(`Stream failed (${res.status})`);
    const messageId = res.headers.get('X-Message-Id') || '';
    const reader = res.body?.getReader();
    if (!reader) throw new Error('Response not readable');
    const decoder = new TextDecoder();
    let fullText = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;
      onChunk(chunk);
    }
    return { messageId, fullText };
  },

  submitFeedback: (messageId: string, sessionId: string, score: number, comment?: string) =>
    authenticatedApi.post('/ai/feedback', { message_id: messageId, session_id: sessionId, score, comment }),
};

export const dailyBriefingAPI = {
  getBriefing: () => authenticatedApi.get('/daily-briefing'),
};

export const streaksAPI = {
  checkIn: (date: string) =>
    authenticatedApi.post('/streaks/check-in', { local_date: date }),
  getStreak: () => authenticatedApi.get('/streaks/me'),
};

export const muhurtaAPI = {
  getEventTypes: () => authenticatedApi.get('/muhurta/event-types'),
  getPanchang: (params: {
    date: string; latitude: number; longitude: number;
    timezone: number; location_name?: string;
  }) => authenticatedApi.post('/muhurta/panchang', params),
  findMuhurtas: (params: {
    event_type: string; start_date: string; end_date: string;
    latitude: number; longitude: number; timezone: number; location_name?: string;
  }) => authenticatedApi.post('/muhurta/find', params),
};

export const triggersAPI = {
  getUpcoming: (category?: string, limit = 20, offset = 0, chartId?: string) =>
    authenticatedApi.get('/triggers/upcoming', { params: { category, limit, offset, chart_id: chartId } }),
  dismiss: (triggerId: string) =>
    authenticatedApi.post(`/triggers/${triggerId}/dismiss`),
  scan: (chartId?: string) =>
    authenticatedApi.post('/triggers/scan', {}, { params: chartId ? { chart_id: chartId } : {} }),
};

export const notificationAPI = {
  registerToken: (token: string, deviceInfo?: object) =>
    authenticatedApi.post('/notifications/register-token', { token, device_info: deviceInfo }),
  getPreferences: () => authenticatedApi.get('/notifications/preferences'),
  updatePreferences: (preferences: object) =>
    authenticatedApi.put('/notifications/preferences', preferences),
  getInbox: (limit = 50) =>
    authenticatedApi.get(`/api/notifications/inbox?limit=${limit}`),
  dismissInbox: (id: string) =>
    authenticatedApi.post(`/api/notifications/dismiss/${id}`),
};

export const quotaAPI = {
  getPlans: () => api.get('/api/quota/plans'),
};

export const promoAPI = {
  validate: (code: string) => authenticatedApi.get(`/promo/validate/${code}`),
  redeem: (code: string) => authenticatedApi.post('/promo/redeem', { code }),
};

export const timelineAPI = {
  getTimeline: (chartId: string, startYear?: number, endYear?: number, includeTransits = true) =>
    authenticatedApi.get(`/timeline/${chartId}`, {
      params: { start_year: startYear, end_year: endYear, include_transits: includeTransits },
    }),
};

export const relationshipAPI = {
  match: (data: {
    p1: { name: string; dob: string; time: string; city: string; lat?: number; lon?: number; tz?: string };
    p2: { name: string; dob: string; time: string; city: string; lat?: number; lon?: number; tz?: string };
  }) => authenticatedApi.post('/matchmaking/calculate', {
    female: { name: data.p1.name, dob: data.p1.dob, time: data.p1.time, location: data.p1.city, lat: data.p1.lat, lon: data.p1.lon, tz: data.p1.tz },
    male: { name: data.p2.name, dob: data.p2.dob, time: data.p2.time, location: data.p2.city, lat: data.p2.lat, lon: data.p2.lon, tz: data.p2.tz },
  }),
  listMatches: () => authenticatedApi.get('/matchmaking/list'),
  getMatch: (id: string) => authenticatedApi.get(`/matchmaking/${id}`),
  deleteMatch: (id: string) => authenticatedApi.delete(`/matchmaking/${id}`),
};
