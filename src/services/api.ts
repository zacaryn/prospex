import axios from 'axios';
import {
  Contact,
  ContactCreate,
  ContactSummary,
  Category,
  Todo,
  TodoCreate,
  DashboardStats,
  ContactStatus,
  TodoPriority
} from '../types';

// Auto-detect the current host and use it for API calls
const getCurrentHost = () => {
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:8000`;
  }
  return 'http://localhost:8000';
};

const API_BASE_URL = process.env.REACT_APP_API_URL || getCurrentHost();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Contact API
export const contactsApi = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    status?: ContactStatus;
    category_id?: number;
    search?: string;
  }): Promise<Contact[]> => {
    const response = await api.get('/api/contacts/', { params });
    return response.data;
  },

  getAllSummary: async (params?: {
    skip?: number;
    limit?: number;
    status?: ContactStatus;
    category_id?: number;
    search?: string;
  }): Promise<ContactSummary[]> => {
    const response = await api.get('/api/contacts/summary', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Contact> => {
    const response = await api.get(`/api/contacts/${id}`);
    return response.data;
  },

  create: async (contact: ContactCreate): Promise<Contact> => {
    const response = await api.post('/api/contacts/', contact);
    return response.data;
  },

  update: async (id: number, contact: Partial<ContactCreate>): Promise<Contact> => {
    const response = await api.put(`/api/contacts/${id}`, contact);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/contacts/${id}`);
  },

  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/api/contacts/dashboard/stats');
    return response.data;
  },
};

// Categories API
export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get('/api/categories/');
    return response.data;
  },

  getById: async (id: number): Promise<Category> => {
    const response = await api.get(`/api/categories/${id}`);
    return response.data;
  },

  create: async (category: Omit<Category, 'id' | 'created_at' | 'updated_at'>): Promise<Category> => {
    const response = await api.post('/api/categories/', category);
    return response.data;
  },

  update: async (id: number, category: Partial<Omit<Category, 'id' | 'created_at' | 'updated_at'>>): Promise<Category> => {
    const response = await api.put(`/api/categories/${id}`, category);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/categories/${id}`);
  },
};

// Todos API
export const todosApi = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    contact_id?: number;
    completed?: boolean;
    priority?: TodoPriority;
    overdue?: boolean;
  }): Promise<Todo[]> => {
    const response = await api.get('/api/todos/', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Todo> => {
    const response = await api.get(`/api/todos/${id}`);
    return response.data;
  },

  create: async (todo: TodoCreate): Promise<Todo> => {
    const response = await api.post('/api/todos/', todo);
    return response.data;
  },

  update: async (id: number, todo: Partial<TodoCreate>): Promise<Todo> => {
    const response = await api.put(`/api/todos/${id}`, todo);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/todos/${id}`);
  },

  toggle: async (id: number): Promise<Todo> => {
    const response = await api.put(`/api/todos/${id}/toggle`);
    return response.data;
  },
};

export default api;
