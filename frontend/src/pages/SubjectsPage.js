import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import subjectService from '../services/subjectService';
import facultyService from '../services/facultyService';
import { getSubjectTypeColor } from '../utils/helpers';
import './PageStyles.css';

/**
 * Subject Management Page.
 * Full CRUD for subjects with faculty assignment.
 */
const SubjectsPage = () => {
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [delItem, setDelItem]     = useState(null);
  const [saving, setSaving]       = useState(false);

  const emptyForm = {
    name: '', code: '', semester: '', department: '',
    credits: '', subjectType: 'THEORY', facultyId: ''
  };
  const [form, setForm] = useState(emptyForm);

  const departments = ['Computer Science', 'Mathematics', 'Physics', 'Electronics', 'Mechanical', 'Civil'];
  const subjectTypes = ['THEORY', 'LAB', 'TUTORIAL'];

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [subData, facData] = await Promise.all([
        subjectService.getAll(),
        facultyService.getAll(),
      ]);
      setSubjects(subData);
      setFaculty(facData);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openAdd = () => {
    setEditItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name || '',
      code: item.code || '',
      semester: item.semester || '',
      department: item.department || '',
      credits: item.credits || '',
      subjectType: item.subjectType || 'THEORY',
      facultyId: item.facultyId || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.code || !form.semester || !form.department) {
      toast.error('Name, code, semester, and department are required');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, semester: parseInt(form.semester), credits: parseInt(form.credits) || null };
      if (editItem) {
        await subjectService.update(editItem.id, payload);
        toast.success('Subject updated successfully');
      } else {
        await subjectService.create(payload);
        toast.success('Subject added successfully');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await subjectService.delete(delItem.id);
      toast.success('Subject deleted');
      setDelItem(null);
      fetchData();
    } catch {
      toast.error('Failed to delete subject');
    }
  };

  const columns = [
    { header: 'Name',       accessor: 'name' },
    { header: 'Code',       accessor: 'code' },
    { header: 'Semester',   accessor: 'semester' },
    { header: 'Department', accessor: 'department' },
    { header: 'Credits',    accessor: 'credits' },
    {
      header: 'Type', key: 'type',
      render: (row) => (
        <span className="badge" style={{
          background: getSubjectTypeColor(row.subjectType) + '20',
          color: getSubjectTypeColor(row.subjectType)
        }}>
          {row.subjectType}
        </span>
      )
    },
    { header: 'Faculty', accessor: 'facultyName' },
  ];

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h2 className="page__title">Subject Management</h2>
          <p className="page__subtitle">Manage courses and assign faculty</p>
        </div>
        <button className="btn btn--primary" onClick={openAdd}>+ Add Subject</button>
      </div>

      <DataTable
        columns={columns}
        data={subjects}
        loading={loading}
        onEdit={openEdit}
        onDelete={(row) => setDelItem(row)}
        searchPlaceholder="Search subjects..."
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editItem ? 'Edit Subject' : 'Add Subject'}>
        <form onSubmit={handleSave} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Subject Name *</label>
              <input className="form-input" value={form.name}
                onChange={e => setForm(p => ({...p, name: e.target.value}))}
                placeholder="Data Structures" required />
            </div>
            <div className="form-group">
              <label className="form-label">Subject Code *</label>
              <input className="form-input" value={form.code}
                onChange={e => setForm(p => ({...p, code: e.target.value}))}
                placeholder="CS101" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Semester *</label>
              <select className="form-input" value={form.semester}
                onChange={e => setForm(p => ({...p, semester: e.target.value}))} required>
                <option value="">Select Semester</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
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
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Credits</label>
              <input className="form-input" type="number" min="1" max="6" value={form.credits}
                onChange={e => setForm(p => ({...p, credits: e.target.value}))}
                placeholder="4" />
            </div>
            <div className="form-group">
              <label className="form-label">Subject Type</label>
              <select className="form-input" value={form.subjectType}
                onChange={e => setForm(p => ({...p, subjectType: e.target.value}))}>
                {subjectTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Assign Faculty</label>
            <select className="form-input" value={form.facultyId}
              onChange={e => setForm(p => ({...p, facultyId: e.target.value}))}>
              <option value="">Select Faculty</option>
              {faculty.map(f => <option key={f.id} value={f.id}>{f.name} — {f.department}</option>)}
            </select>
          </div>
          <div className="modal-form__actions">
            <button type="button" className="btn btn--outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : (editItem ? 'Update' : 'Add Subject')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!delItem} onClose={() => setDelItem(null)} title="Confirm Delete" size="sm">
        <div className="confirm-delete">
          <p>Delete subject <strong>{delItem?.name}</strong>?</p>
          <p className="confirm-delete__warning">This cannot be undone.</p>
          <div className="modal-form__actions">
            <button className="btn btn--outline" onClick={() => setDelItem(null)}>Cancel</button>
            <button className="btn btn--danger" onClick={handleDelete}>Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SubjectsPage;
