export enum ContactStatus {
  PROSPECT = 'prospect',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  ON_HOLD = 'on_hold',
  CANCELLED = 'cancelled',
}

export enum TodoPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  color: string;
  created_at: string;
  updated_at?: string;
}

export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  priority: TodoPriority;
  due_date?: string;
  reminder_date?: string;
  contact_id: number;
  created_at: string;
  updated_at?: string;
  completed_at?: string;
}

export interface Contact {
  id: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  position?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  project_name?: string;
  project_description?: string;
  status: ContactStatus;
  hourly_rate?: string;
  estimated_hours?: number;
  category_id?: number;
  created_at: string;
  updated_at?: string;
  last_contact_date?: string;
  category?: Category;
  todos: Todo[];
}

export interface ContactSummary {
  id: number;
  name: string;
  email: string;
  company?: string;
  status: ContactStatus;
  category?: Category;
  project_name?: string;
  last_contact_date?: string;
  pending_todos: number;
  overdue_todos: number;
}

export interface ReminderWithContact {
  id: number;
  title: string;
  description?: string;
  priority: TodoPriority;
  due_date?: string;
  reminder_date?: string;
  contact_id: number;
  contact_name: string;
  contact_email: string;
  created_at: string;
}

export interface DashboardStats {
  total_contacts: number;
  active_projects: number;
  pending_todos: number;
  overdue_todos: number;
  recent_contacts: ContactSummary[];
  upcoming_reminders: ReminderWithContact[];
}

export interface ContactCreate {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  position?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  project_name?: string;
  project_description?: string;
  status?: ContactStatus;
  hourly_rate?: string;
  estimated_hours?: number;
  category_id?: number;
}

export interface TodoCreate {
  title: string;
  description?: string;
  priority?: TodoPriority;
  due_date?: string;
  reminder_date?: string;
  contact_id: number;
}
