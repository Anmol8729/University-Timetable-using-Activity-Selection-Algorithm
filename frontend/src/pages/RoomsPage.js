import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import roomService from '../services/roomService';
import { getRoomTypeColor } from '../utils/helpers';
import './PageStyles.css';

/**
 * Room Management Page.
 * Full CRUD for classrooms and labs.
 */
const RoomsPage = () => {
  const [rooms, setRooms]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [delItem, setDelItem]     = useState(null);
  const [saving, setSaving]       = useState(false);

  const emptyForm = {
    roomNumber: '', capacity: '', type: 'CLASSROOM',
    building: '', floorNumber: '', hasProjector: false
  };
  const [form, setForm] = useState(emptyForm);

  const roomTypes = ['CLASSROOM', 'LAB', 'SEMINAR_HALL', 'AUDITORIUM'];

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      setRooms(await roomService.getAll());
    } catch {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const openAdd = () => {
    setEditItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      roomNumber: item.roomNumber || '',
      capacity: item.capacity || '',
      type: item.type || 'CLASSROOM',
      building: item.building || '',
      floorNumber: item.floorNumber || '',
      hasProjector: item.hasProjector || false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.roomNumber || !form.capacity || !form.type) {
      toast.error('Room number, capacity, and type are required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        capacity: parseInt(form.capacity),
        floorNumber: form.floorNumber ? parseInt(form.floorNumber) : null,
      };
      if (editItem) {
        await roomService.update(editItem.id, payload);
        toast.success('Room updated successfully');
      } else {
        await roomService.create(payload);
        toast.success('Room added successfully');
      }
      setModalOpen(false);
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await roomService.delete(delItem.id);
      toast.success('Room deleted');
      setDelItem(null);
      fetchRooms();
    } catch {
      toast.error('Failed to delete room');
    }
  };

  const columns = [
    { header: 'Room No.',  accessor: 'roomNumber' },
    { header: 'Capacity',  accessor: 'capacity' },
    {
      header: 'Type', key: 'type',
      render: (row) => (
        <span className="badge" style={{
          background: getRoomTypeColor(row.type) + '20',
          color: getRoomTypeColor(row.type)
        }}>
          {row.type}
        </span>
      )
    },
    { header: 'Building',  accessor: 'building' },
    { header: 'Floor',     accessor: 'floorNumber' },
    {
      header: 'Projector', key: 'proj',
      render: (row) => row.hasProjector ? '✅' : '❌'
    },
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
          <h2 className="page__title">Room Management</h2>
          <p className="page__subtitle">Manage classrooms, labs, and halls</p>
        </div>
        <button className="btn btn--primary" onClick={openAdd}>+ Add Room</button>
      </div>

      <DataTable
        columns={columns}
        data={rooms}
        loading={loading}
        onEdit={openEdit}
        onDelete={(row) => setDelItem(row)}
        searchPlaceholder="Search rooms..."
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editItem ? 'Edit Room' : 'Add Room'}>
        <form onSubmit={handleSave} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Room Number *</label>
              <input className="form-input" value={form.roomNumber}
                onChange={e => setForm(p => ({...p, roomNumber: e.target.value}))}
                placeholder="A101" required />
            </div>
            <div className="form-group">
              <label className="form-label">Capacity *</label>
              <input className="form-input" type="number" min="1" value={form.capacity}
                onChange={e => setForm(p => ({...p, capacity: e.target.value}))}
                placeholder="60" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Room Type *</label>
              <select className="form-input" value={form.type}
                onChange={e => setForm(p => ({...p, type: e.target.value}))} required>
                {roomTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Building</label>
              <input className="form-input" value={form.building}
                onChange={e => setForm(p => ({...p, building: e.target.value}))}
                placeholder="Block A" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Floor Number</label>
              <input className="form-input" type="number" min="0" value={form.floorNumber}
                onChange={e => setForm(p => ({...p, floorNumber: e.target.value}))}
                placeholder="1" />
            </div>
            <div className="form-group" style={{ justifyContent: 'flex-end', paddingTop: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.hasProjector}
                  onChange={e => setForm(p => ({...p, hasProjector: e.target.checked}))} />
                Has Projector
              </label>
            </div>
          </div>
          <div className="modal-form__actions">
            <button type="button" className="btn btn--outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : (editItem ? 'Update' : 'Add Room')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!delItem} onClose={() => setDelItem(null)} title="Confirm Delete" size="sm">
        <div className="confirm-delete">
          <p>Delete room <strong>{delItem?.roomNumber}</strong>?</p>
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

export default RoomsPage;
