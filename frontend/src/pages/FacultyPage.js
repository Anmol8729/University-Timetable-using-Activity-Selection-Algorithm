import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import facultyService from '../services/facultyService';
import './PageStyles.css';

/**
 * Faculty Management Page.
 * Full CRUD for faculty members with modal forms.
 */
const FacultyPage = () => {
  const [faculty, setFaculty]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [delItem, setDelItem]     = useState(null);
  const [saving, setSaving]       = useState(false);

  const emptyForm = { name: '', department: '', email: '', phoneNumber: '', designation: '' };
  const [form, setForm] = useState(emptyForm);

  const departments = ['Computer Science', 'Mathematics', 'Physics', 'Electronics', 'Mechanical', 'Civil', 'Chemistry'];
  const designations = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'];

  const fetchFaculty = useCallback(async () => {
    setLoading(true);
    try {
      const data = await facultyService.getAll();
      setFaculty(data);
    } catch {
      toast.error('Failed to load faculty');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFaculty(); }, [fetchFaculty]);

  const openAdd = () => {
    setEditItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name || '',
      department: item.department || '',
      email: item.email || '',
      phoneNumber: item.phoneNumber || '',
      designation: item.designation || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.department || !form.email) {
      toast.error('Name, department, and email are required');
      return;
    }
    setSaving(true);
    try {
      if (editItem) {
        await facultyService.update(editItem.id, form);
        toast.success('Faculty updated successfully');
      } else {
        await facultyService.create(form);
        toast.success('Faculty added successfully');
      }
      setModalOpen(false);
      fetchFaculty();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!delItem) return;
    try {
      await facultyService.delete(delItem.id);
      toast.success('Faculty deleted successfully');
      setDelItem(null);
      fetchFaculty();
    } catch {
      toast.error('Failed to delete faculty');
    }
  };

  const columns = [
    { header: 'Name',        accessor: 'name' },
    { header: 'Department',  accessor: 'department' },
    { header: 'Email',       accessor: 'email' },
    { header: 'Designation', accessor: 'designation' },
    { header: 'Phone',       accessor: 'phoneNumber' },
    {
      header: 'Status', key: 'status',
      render: (row) => (
        <span className={`badge ${row.isActive ? 'badge--green' : 'badge--red'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
  ];

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2 className="page__title">Faculty Management</h2>
          <p className="page__subtitle">Manage university faculty members</p>
        </div>
        <button className="btn btn--primary" onClick={openAdd}>
          + Add Faculty
        </button>
      </div>

      <DataTable
        columns={columns}
        data={faculty}
        loading={loading}
        onEdit={openEdit}
        onDelete={(row) => setDelItem(row)}
        searchPlaceholder="Search faculty by name, department..."
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? 'Edit Faculty' : 'Add Faculty'}
      >
        <form onSubmit={handleSave} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name}
                onChange={e => setForm(p => ({...p, name: e.target.value}))}
                placeholder="Dr. John Smith" required />
            </div>
            <div className="form-group">
              <label className="form-label">Department *</label>
              <select className="form-input" value={form.department}
                onChange={e => setForm(p => ({...p, department: e.target.value}))} required>
                <option value="">Select Department</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input className="form-input" type="email" value={form.email}
              onChange={e => setForm(p => ({...p, email: e.target.value}))}
              placeholder="faculty@university.edu" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input className="form-input" value={form.phoneNumber}
                onChange={e => setForm(p => ({...p, phoneNumber: e.target.value}))}
                placeholder="9876543210" />
            </div>
            <div className="form-group">
              <label className="form-label">Designation</label>
              <select className="form-input" value={form.designation}
                onChange={e => setForm(p => ({...p, designation: e.target.value}))}>
                <option value="">Select Designation</option>
                {designations.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-form__actions">
            <button type="button" className="btn btn--outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : (editItem ? 'Update' : 'Add Faculty')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!delItem} onClose={() => setDelItem(null)} title="Confirm Delete" size="sm">
        <div className="confirm-delete">
          <p>Are you sure you want to delete <strong>{delItem?.name}</strong>?</p>
          <p className="confirm-delete__warning">This action cannot be undone.</p>
          <div className="modal-form__actions">
            <button className="btn btn--outline" onClick={() => setDelItem(null)}>Cancel</button>
            <button className="btn btn--danger" onClick={handleDelete}>Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default FacultyPage;
