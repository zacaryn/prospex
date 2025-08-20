import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { contactsApi } from '../services/api';
import { ContactSummary, Contact, Category, ContactStatus, ContactCreate } from '../types';

interface ContactModalProps {
  contact?: ContactSummary | Contact | null;
  categories: Category[];
  onClose: () => void;
  onSave: () => void;
}

const ContactModal: React.FC<ContactModalProps> = ({
  contact,
  categories,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<ContactCreate>({
    name: '',
    email: '',
    phone: '',
    company: '',
    position: '',
    website: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postal_code: '',
    project_name: '',
    project_description: '',
    status: ContactStatus.PROSPECT,
    hourly_rate: '',
    estimated_hours: undefined,
    category_id: undefined,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (contact) {
      // Check if this is a full Contact object or just a ContactSummary
      if ('phone' in contact) {
        // It's a full Contact object, use it directly
        setFormData({
          name: contact.name,
          email: contact.email,
          phone: contact.phone || '',
          company: contact.company || '',
          position: contact.position || '',
          website: contact.website || '',
          address: contact.address || '',
          city: contact.city || '',
          state: contact.state || '',
          country: contact.country || '',
          postal_code: contact.postal_code || '',
          project_name: contact.project_name || '',
          project_description: contact.project_description || '',
          status: contact.status,
          hourly_rate: contact.hourly_rate || '',
          estimated_hours: contact.estimated_hours || undefined,
          category_id: contact.category?.id,
        });
      } else {
        // It's a ContactSummary, fetch the full data
        fetchFullContactData(contact.id);
      }
    }
  }, [contact]);

  const fetchFullContactData = async (contactId: number) => {
    try {
      const { contactsApi } = await import('../services/api');
      const fullContact = await contactsApi.getById(contactId);
      setFormData({
        name: fullContact.name,
        email: fullContact.email,
        phone: fullContact.phone || '',
        company: fullContact.company || '',
        position: fullContact.position || '',
        website: fullContact.website || '',
        address: fullContact.address || '',
        city: fullContact.city || '',
        state: fullContact.state || '',
        country: fullContact.country || '',
        postal_code: fullContact.postal_code || '',
        project_name: fullContact.project_name || '',
        project_description: fullContact.project_description || '',
        status: fullContact.status,
        hourly_rate: fullContact.hourly_rate || '',
        estimated_hours: fullContact.estimated_hours || undefined,
        category_id: fullContact.category?.id,
      });
    } catch (err) {
      console.error('Error fetching full contact data:', err);
      // Fallback to partial data from ContactSummary
      if (contact) {
        setFormData({
          name: contact.name,
          email: contact.email,
          phone: '',
          company: contact.company || '',
          position: '',
          website: '',
          address: '',
          city: '',
          state: '',
          country: '',
          postal_code: '',
          project_name: contact.project_name || '',
          project_description: '',
          status: contact.status,
          hourly_rate: '',
          estimated_hours: undefined,
          category_id: contact.category?.id,
        });
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (contact) {
        await contactsApi.update(contact.id, formData);
      } else {
        await contactsApi.create(formData);
      }
      onSave();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save contact');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'category_id' || name === 'estimated_hours' 
        ? (value ? parseInt(value) : undefined) 
        : value,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {contact ? 'Edit Contact' : 'Add New Contact'}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Basic Information */}
                <div className="sm:col-span-2">
                  <h4 className="text-md font-medium text-gray-900 mb-3">Basic Information</h4>
                </div>

                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email *
                  </label>
                  <input
                    type="text"
                    id="email"
                    name="email"
                    required
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="harriet.h.morgan.vol@army.mil"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                    Company
                  </label>
                  <input
                    type="text"
                    id="company"
                    name="company"
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.company}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="position" className="block text-sm font-medium text-gray-700">
                    Position
                  </label>
                  <input
                    type="text"
                    id="position"
                    name="position"
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.position}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="website" className="block text-sm font-medium text-gray-700">
                    Website
                  </label>
                  <input
                    type="url"
                    id="website"
                    name="website"
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>

                {/* Project Information */}
                <div className="sm:col-span-2 mt-4">
                  <h4 className="text-md font-medium text-gray-900 mb-3">Project Information</h4>
                </div>

                <div>
                  <label htmlFor="project_name" className="block text-sm font-medium text-gray-700">
                    Project Name
                  </label>
                  <input
                    type="text"
                    id="project_name"
                    name="project_name"
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.project_name}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="prospect">Prospect</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="category_id" className="block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <select
                    id="category_id"
                    name="category_id"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                    value={formData.category_id || ''}
                    onChange={handleChange}
                  >
                    <option value="">No Category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="hourly_rate" className="block text-sm font-medium text-gray-700">
                    Hourly Rate
                  </label>
                  <input
                    type="text"
                    id="hourly_rate"
                    name="hourly_rate"
                    placeholder="$100/hr"
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.hourly_rate}
                    onChange={handleChange}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="project_description" className="block text-sm font-medium text-gray-700">
                    Project Description
                  </label>
                  <textarea
                    id="project_description"
                    name="project_description"
                    rows={3}
                    className="mt-1 focus:ring-primary-500 focus:border-primary-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                    value={formData.project_description}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {loading ? 'Saving...' : contact ? 'Update Contact' : 'Create Contact'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactModal;
