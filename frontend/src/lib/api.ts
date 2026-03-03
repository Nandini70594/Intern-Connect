import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'company';
}

export interface AuthResponse {
  user: User;
}

export interface Stats {
  students: number;
  companies: number;
  matches: number;
}

export const authAPI = {
  signup: async (data: { name: string; email: string; password: string; role: string }) => {
    const response = await api.post<AuthResponse>('/api/auth/signup', data);
    return response.data;
  },
  login: async (data: { email: string; password: string }) => {
    const response = await api.post<AuthResponse>('/api/auth/login', data);
    return response.data;
  },
};

export const statsAPI = {
  getStats: async () => {
    const response = await api.get<Stats>('/api/stats');
    return response.data;
  },
};

export const studentAPI = {
  getProfileCompletion: async (studentId: number) => {
    const response = await api.get(`/api/students/profile-score`, {
      params: { studentId },
    });
    return response.data; 
  },
};


