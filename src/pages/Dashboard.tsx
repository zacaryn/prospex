import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  UserGroupIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { contactsApi } from '../services/api';
import { DashboardStats, ContactSummary, ReminderWithContact } from '../types';
import { format } from 'date-fns';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const data = await contactsApi.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-800 bg-green-100';
      case 'prospect':
        return 'text-blue-800 bg-blue-100';
      case 'completed':
        return 'text-gray-800 bg-gray-100';
      case 'on_hold':
        return 'text-yellow-800 bg-yellow-100';
      case 'cancelled':
        return 'text-red-800 bg-red-100';
      default:
        return 'text-gray-800 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'text-red-800 bg-red-100';
      case 'high':
        return 'text-orange-800 bg-orange-100';
      case 'medium':
        return 'text-yellow-800 bg-yellow-100';
      case 'low':
        return 'text-green-800 bg-green-100';
      default:
        return 'text-gray-800 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
          <div className="ml-3">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-gray-900">
          Dashboard
        </h1>
        <p className="mt-2 text-gray-600">
          Overview of your contacts and projects
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-6 bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center">
                <UserGroupIcon className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-primary-700">
                Total Contacts
              </p>
              <p className="text-2xl font-bold text-primary-900">
                {stats.total_contacts}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-br from-success-50 to-success-100 border-success-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-success-500 rounded-xl flex items-center justify-center">
                <CheckCircleIcon className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-success-700">
                Active Projects
              </p>
              <p className="text-2xl font-bold text-success-900">
                {stats.active_projects}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-br from-accent-50 to-accent-100 border-accent-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-accent-500 rounded-xl flex items-center justify-center">
                <ClockIcon className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-accent-700">
                Pending Tasks
              </p>
              <p className="text-2xl font-bold text-accent-900">
                {stats.pending_todos}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-br from-warning-50 to-warning-100 border-warning-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-warning-500 rounded-xl flex items-center justify-center">
                <ExclamationTriangleIcon className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm font-medium text-warning-700">
                Overdue Tasks
              </p>
              <p className="text-2xl font-bold text-warning-900">
                {stats.overdue_todos}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Contacts & Upcoming Reminders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Contacts */}
        <div className="card">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Recent Contacts</h3>
              <Link
                to="/contacts"
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                View all
              </Link>
            </div>
            {stats.recent_contacts.length === 0 ? (
              <p className="text-sm text-gray-500">No recent contacts</p>
            ) : (
              <div className="space-y-3">
                {stats.recent_contacts.map((contact: ContactSummary) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center">
                        <Link
                          to={`/contacts/${contact.id}`}
                          className="text-sm font-medium text-gray-900 hover:text-primary-600"
                        >
                          {contact.name}
                        </Link>
                        <span
                          className={`ml-2 inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                            contact.status
                          )}`}
                        >
                          {contact.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{contact.email}</p>
                      {contact.company && (
                        <p className="text-sm text-gray-500">{contact.company}</p>
                      )}
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      {contact.pending_todos > 0 && (
                        <div className="text-blue-600">
                          {contact.pending_todos} pending
                        </div>
                      )}
                      {contact.overdue_todos > 0 && (
                        <div className="text-red-600">
                          {contact.overdue_todos} overdue
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Reminders */}
        <div className="card">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Upcoming Reminders
            </h3>
            {stats.upcoming_reminders.length === 0 ? (
              <p className="text-sm text-gray-500">No upcoming reminders</p>
            ) : (
              <div className="space-y-3">
                {stats.upcoming_reminders.map((reminder: ReminderWithContact) => (
                  <Link
                    key={reminder.id}
                    to={`/contacts/${reminder.contact_id}`}
                    className="block hover:bg-gray-100 transition-colors duration-150"
                  >
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center">
                          <h4 className="text-sm font-medium text-gray-900">
                            {reminder.title}
                          </h4>
                          <span
                            className={`ml-2 inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(
                              reminder.priority
                            )}`}
                          >
                            {reminder.priority}
                          </span>
                        </div>
                        <p className="text-sm text-primary-600 mt-1">
                          Contact: {reminder.contact_name}
                        </p>
                        {reminder.description && (
                          <p className="text-sm text-gray-500 mt-1">
                            {reminder.description}
                          </p>
                        )}
                      </div>
                      <div className="text-right text-sm text-gray-500">
                        {reminder.reminder_date && (
                          <div>
                            {format(new Date(reminder.reminder_date), 'MMM d, h:mm a')}
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
