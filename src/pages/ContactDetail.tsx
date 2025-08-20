import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeftIcon,
  PencilIcon,
  PlusIcon,
  CheckIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { contactsApi, todosApi, categoriesApi } from '../services/api';
import { Contact, Todo, TodoCreate, TodoPriority, Category } from '../types';
import ContactModal from '../components/ContactModal';
import { format } from 'date-fns';

const ContactDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [contact, setContact] = useState<Contact | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTodoForm, setShowTodoForm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [todoForm, setTodoForm] = useState<TodoCreate>({
    title: '',
    description: '',
    priority: TodoPriority.MEDIUM,
    due_date: '',
    reminder_date: '',
    contact_id: parseInt(id || '0'),
  });

  useEffect(() => {
    if (id) {
      fetchContact();
      fetchCategories();
    }
  }, [id]);

  const fetchContact = async () => {
    try {
      setLoading(true);
      const data = await contactsApi.getById(parseInt(id!));
      setContact(data);
    } catch (err) {
      setError('Failed to load contact');
      console.error('Error fetching contact:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await categoriesApi.getAll();
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const handleContactSaved = () => {
    setShowEditModal(false);
    fetchContact(); // Refresh contact data
  };

  const handleTodoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate datetime inputs
    if (todoForm.due_date && !isValidDateTime(todoForm.due_date)) {
      alert('Please enter a valid due date');
      return;
    }
    if (todoForm.reminder_date && !isValidDateTime(todoForm.reminder_date)) {
      alert('Please enter a valid reminder date');
      return;
    }
    
    try {
      // Convert date strings to ISO format for the API
      const todoData = {
        ...todoForm,
        due_date: todoForm.due_date ? new Date(todoForm.due_date).toISOString() : undefined,
        reminder_date: todoForm.reminder_date ? new Date(todoForm.reminder_date).toISOString() : undefined,
      };
      
      await todosApi.create(todoData);
      setTodoForm({
        title: '',
        description: '',
        priority: TodoPriority.MEDIUM,
        due_date: '',
        reminder_date: '',
        contact_id: parseInt(id || '0'),
      });
      setShowTodoForm(false);
      fetchContact(); // Refresh to get updated todos
    } catch (err) {
      console.error('Error creating todo:', err);
      alert('Failed to create task. Please try again.');
    }
  };

  const isValidDateTime = (dateTimeString: string): boolean => {
    if (!dateTimeString) return true; // Empty is valid (optional)
    const date = new Date(dateTimeString);
    return !isNaN(date.getTime());
  };

  const handleTodoToggle = async (todoId: number) => {
    try {
      await todosApi.toggle(todoId);
      fetchContact(); // Refresh to get updated todos
    } catch (err) {
      console.error('Error toggling todo:', err);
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

  if (error || !contact) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-sm text-red-800">{error || 'Contact not found'}</p>
        <Link to="/contacts" className="text-sm text-primary-600 hover:text-primary-500">
          Back to contacts
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/contacts"
            className="text-gray-400 hover:text-gray-600"
          >
            <ArrowLeftIcon className="h-6 w-6" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{contact.name}</h1>
            <p className="text-sm text-gray-500">{contact.email}</p>
          </div>
        </div>
        <button 
          onClick={() => setShowEditModal(true)}
          className="btn-secondary"
        >
          <PencilIcon className="h-4 w-4 mr-2" />
          Edit Contact
        </button>
      </div>

      {/* Contact Information */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Email</dt>
                  <dd className="text-sm text-gray-900">{contact.email}</dd>
                </div>
                {contact.phone && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Phone</dt>
                    <dd className="text-sm text-gray-900">{contact.phone}</dd>
                  </div>
                )}
                {contact.company && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Company</dt>
                    <dd className="text-sm text-gray-900">{contact.company}</dd>
                  </div>
                )}
                {contact.position && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Position</dt>
                    <dd className="text-sm text-gray-900">{contact.position}</dd>
                  </div>
                )}
                {contact.website && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Website</dt>
                    <dd className="text-sm text-gray-900">
                      <a 
                        href={contact.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-500"
                      >
                        {contact.website}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Project Information</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Status</dt>
                  <dd className="text-sm text-gray-900">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                        contact.status
                      )}`}
                    >
                      {contact.status.replace('_', ' ')}
                    </span>
                  </dd>
                </div>
                {contact.project_name && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Project Name</dt>
                    <dd className="text-sm text-gray-900">{contact.project_name}</dd>
                  </div>
                )}
                {contact.category && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Category</dt>
                    <dd className="text-sm text-gray-900">
                      <span
                        className="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                        style={{
                          backgroundColor: contact.category.color + '20',
                          color: contact.category.color,
                        }}
                      >
                        {contact.category.name}
                      </span>
                    </dd>
                  </div>
                )}
                {contact.hourly_rate && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Hourly Rate</dt>
                    <dd className="text-sm text-gray-900">{contact.hourly_rate}</dd>
                  </div>
                )}
                {contact.project_description && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Description</dt>
                    <dd className="text-sm text-gray-900">{contact.project_description}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Tasks/Todos */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Tasks & Reminders</h3>
            <button
              onClick={() => setShowTodoForm(true)}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
            >
              <PlusIcon className="h-4 w-4 mr-1" />
              Add Task
            </button>
          </div>

          {/* Todo Form */}
          {showTodoForm && (
            <form onSubmit={handleTodoSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    required
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={todoForm.title}
                    onChange={(e) => setTodoForm({ ...todoForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
                    Priority
                  </label>
                  <select
                    id="priority"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                    value={todoForm.priority}
                    onChange={(e) => setTodoForm({ ...todoForm, priority: e.target.value as TodoPriority })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="due_date" className="block text-sm font-medium text-gray-700">
                    Due Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    id="due_date"
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    value={todoForm.due_date}
                    onChange={(e) => setTodoForm({ ...todoForm, due_date: e.target.value })}
                  />
                  <p className="mt-1 text-xs text-gray-500">When this task should be completed (MM/DD/YYYY, HH:MM AM/PM)</p>
                </div>
                <div>
                  <label htmlFor="reminder_date" className="block text-sm font-medium text-gray-700">
                    Reminder Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    id="reminder_date"
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md px-3 py-2"
                    value={todoForm.reminder_date}
                    onChange={(e) => setTodoForm({ ...todoForm, reminder_date: e.target.value })}
                  />
                  <p className="mt-1 text-xs text-gray-500">When to remind you about this task (MM/DD/YYYY, HH:MM AM/PM)</p>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={todoForm.description}
                    onChange={(e) => setTodoForm({ ...todoForm, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="mt-4 flex space-x-3">
                <button
                  type="submit"
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                >
                  Add Task
                </button>
                <button
                  type="button"
                  onClick={() => setShowTodoForm(false)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Tasks List */}
          {contact.todos.length === 0 ? (
            <p className="text-sm text-gray-500">No tasks yet</p>
          ) : (
            <div className="space-y-3">
              {contact.todos.map((todo: Todo) => (
                <div
                  key={todo.id}
                  className={`flex items-center p-3 rounded-lg border ${
                    todo.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-300'
                  }`}
                >
                  <button
                    onClick={() => handleTodoToggle(todo.id)}
                    className={`flex-shrink-0 h-5 w-5 rounded-full border-2 flex items-center justify-center mr-3 ${
                      todo.completed
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 hover:border-primary-500'
                    }`}
                  >
                    {todo.completed && <CheckIcon className="h-3 w-3" />}
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h4
                        className={`text-sm font-medium ${
                          todo.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                        }`}
                      >
                        {todo.title}
                      </h4>
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(
                          todo.priority
                        )}`}
                      >
                        {todo.priority}
                      </span>
                    </div>
                    {todo.description && (
                      <p className={`text-sm mt-1 ${todo.completed ? 'text-gray-400' : 'text-gray-500'}`}>
                        {todo.description}
                      </p>
                    )}
                    {(todo.due_date || todo.reminder_date) && (
                      <div className="flex space-x-4 mt-2 text-xs text-gray-500">
                        {todo.due_date && (
                          <div className="flex items-center">
                            <ClockIcon className="h-3 w-3 mr-1" />
                            Due: {format(new Date(todo.due_date), 'MMM d, h:mm a')}
                          </div>
                        )}
                        {todo.reminder_date && (
                          <div className="flex items-center">
                            <ClockIcon className="h-3 w-3 mr-1" />
                            Reminder: {format(new Date(todo.reminder_date), 'MMM d, h:mm a')}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Contact Modal */}
      {showEditModal && (
        <ContactModal
          contact={contact}
          categories={categories}
          onClose={() => setShowEditModal(false)}
          onSave={handleContactSaved}
        />
      )}
    </div>
  );
};

export default ContactDetail;
