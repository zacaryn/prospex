import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusIcon,
  PhoneIcon,
  EnvelopeIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { contactsApi } from '../services/api';
import { ContactSummary, ContactStatus } from '../types';
import { format } from 'date-fns';

const Pipeline: React.FC = () => {
  const [contacts, setContacts] = useState<ContactSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const data = await contactsApi.getAllSummary();
      setContacts(data);
    } catch (err) {
      setError('Failed to load contacts');
      console.error('Error fetching contacts:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status: ContactStatus) => {
    switch (status) {
      case ContactStatus.PROSPECT:
        return {
          title: 'Prospects',
          color: 'bg-blue-500',
          lightColor: 'bg-blue-50',
          textColor: 'text-blue-700',
          borderColor: 'border-blue-200',
          description: 'Potential new clients'
        };
      case ContactStatus.ACTIVE:
        return {
          title: 'Active Projects',
          color: 'bg-success-500',
          lightColor: 'bg-success-50',
          textColor: 'text-success-700',
          borderColor: 'border-success-200',
          description: 'Currently working with'
        };
      case ContactStatus.ON_HOLD:
        return {
          title: 'On Hold',
          color: 'bg-warning-500',
          lightColor: 'bg-warning-50',
          textColor: 'text-warning-700',
          borderColor: 'border-warning-200',
          description: 'Temporarily paused'
        };
      case ContactStatus.COMPLETED:
        return {
          title: 'Completed',
          color: 'bg-gray-500',
          lightColor: 'bg-gray-50',
          textColor: 'text-gray-700',
          borderColor: 'border-gray-200',
          description: 'Successfully finished'
        };
      case ContactStatus.CANCELLED:
        return {
          title: 'Cancelled',
          color: 'bg-danger-500',
          lightColor: 'bg-danger-50',
          textColor: 'text-danger-700',
          borderColor: 'border-danger-200',
          description: 'Did not proceed'
        };
      default:
        return {
          title: 'Unknown',
          color: 'bg-gray-500',
          lightColor: 'bg-gray-50',
          textColor: 'text-gray-700',
          borderColor: 'border-gray-200',
          description: ''
        };
    }
  };

  const groupedContacts = contacts.reduce((acc, contact) => {
    if (!acc[contact.status]) {
      acc[contact.status] = [];
    }
    acc[contact.status].push(contact);
    return acc;
  }, {} as Record<ContactStatus, ContactSummary[]>);

  const statusOrder: ContactStatus[] = [
    ContactStatus.PROSPECT,
    ContactStatus.ACTIVE,
    ContactStatus.ON_HOLD,
    ContactStatus.COMPLETED,
    ContactStatus.CANCELLED
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-danger-50 border border-danger-200 rounded-xl p-4">
        <div className="flex">
          <ExclamationTriangleIcon className="h-5 w-5 text-danger-400" />
          <div className="ml-3">
            <p className="text-sm text-danger-800">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">
            Client Pipeline
          </h1>
          <p className="mt-2 text-gray-600">
            Visual overview of your client relationships and project status
          </p>
        </div>
        <Link
          to="/contacts"
          className="btn-primary"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Add Contact
        </Link>
      </div>

      {/* Pipeline Flow */}
      <div className="overflow-x-auto">
        <div className="flex space-x-6 min-w-max pb-4">
          {statusOrder.map((status) => {
            const statusInfo = getStatusInfo(status);
            const statusContacts = groupedContacts[status] || [];
            
            return (
              <div key={status} className="flex-shrink-0 w-80">
                {/* Column Header */}
                <div className={`${statusInfo.lightColor} ${statusInfo.borderColor} border rounded-xl p-4 mb-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 ${statusInfo.color} rounded-full`}></div>
                      <div>
                        <h3 className={`text-lg font-semibold ${statusInfo.textColor}`}>
                          {statusInfo.title}
                        </h3>
                        <p className="text-sm text-gray-500">{statusInfo.description}</p>
                      </div>
                    </div>
                    <div className={`${statusInfo.color} text-white text-sm font-medium px-2 py-1 rounded-full`}>
                      {statusContacts.length}
                    </div>
                  </div>
                </div>

                {/* Cards */}
                <div className="space-y-3">
                  {statusContacts.map((contact) => (
                    <Link
                      key={contact.id}
                      to={`/contacts/${contact.id}`}
                      className="block"
                    >
                      <div className="card-hover p-4 transition-all duration-200 hover:scale-105">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 mb-1">
                              {contact.name}
                            </h4>
                            {contact.company && (
                              <p className="text-sm text-gray-600 mb-2">
                                {contact.company}
                              </p>
                            )}
                            {contact.project_name && (
                              <p className="text-sm font-medium text-primary-600 mb-2">
                                {contact.project_name}
                              </p>
                            )}
                          </div>
                          {contact.category && (
                            <span
                              className="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                              style={{
                                backgroundColor: contact.category.color + '20',
                                color: contact.category.color,
                              }}
                            >
                              {contact.category.name}
                            </span>
                          )}
                        </div>

                        {/* Contact Info */}
                        <div className="space-y-2 mb-3">
                          <div className="flex items-center text-xs text-gray-500">
                            <EnvelopeIcon className="h-3 w-3 mr-1" />
                            {contact.email}
                          </div>
                          {contact.last_contact_date && (
                            <div className="flex items-center text-xs text-gray-500">
                              <ClockIcon className="h-3 w-3 mr-1" />
                              Last contact: {format(new Date(contact.last_contact_date), 'MMM d')}
                            </div>
                          )}
                        </div>

                        {/* Task Indicators */}
                        {(contact.pending_todos > 0 || contact.overdue_todos > 0) && (
                          <div className="flex space-x-2 pt-3 border-t border-gray-100">
                            {contact.pending_todos > 0 && (
                              <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full">
                                {contact.pending_todos} pending
                              </span>
                            )}
                            {contact.overdue_todos > 0 && (
                              <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-danger-800 bg-danger-100 rounded-full">
                                {contact.overdue_todos} overdue
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}

                  {/* Empty State */}
                  {statusContacts.length === 0 && (
                    <div className="card p-6 text-center">
                      <div className={`w-12 h-12 ${statusInfo.lightColor} rounded-full flex items-center justify-center mx-auto mb-3`}>
                        <div className={`w-3 h-3 ${statusInfo.color} rounded-full`}></div>
                      </div>
                      <p className="text-sm text-gray-500">
                        No {statusInfo.title.toLowerCase()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {statusOrder.map((status) => {
          const statusInfo = getStatusInfo(status);
          const count = groupedContacts[status]?.length || 0;
          
          return (
            <div key={status} className="card p-4">
              <div className="flex items-center">
                <div className={`w-3 h-3 ${statusInfo.color} rounded-full mr-3`}></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">{statusInfo.title}</p>
                  <p className={`text-2xl font-bold ${statusInfo.textColor}`}>{count}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Pipeline;
