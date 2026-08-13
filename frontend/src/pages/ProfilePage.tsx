import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { Order, UserProfile } from '../types';

const emptyProfile: Partial<UserProfile> = {
  first_name: '',
  last_name: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  country: '',
  zip: '',
  phone: '',
  phone_isd: '',
  whatsapp_linked: false,
  date_of_birth: '',
  instagram_id: '',
  facebook_id: '',
};

export function ProfilePage() {
  const { profile, refreshProfile, verifyPassword } = useAuth();
  const [form, setForm] = useState<Partial<UserProfile>>(emptyProfile);
  const [password, setPassword] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setForm({
        first_name: profile.first_name ?? '',
        last_name: profile.last_name ?? '',
        address_line1: profile.address_line1 ?? '',
        address_line2: profile.address_line2 ?? '',
        city: profile.city ?? '',
        state: profile.state ?? '',
        country: profile.country ?? '',
        zip: profile.zip ?? '',
        phone: profile.phone ?? '',
        phone_isd: profile.phone_isd ?? '',
        whatsapp_linked: profile.whatsapp_linked,
        date_of_birth: profile.date_of_birth ?? '',
        instagram_id: profile.instagram_id ?? '',
        facebook_id: profile.facebook_id ?? '',
      });
    }
  }, [profile]);

  useEffect(() => {
    api.orders.mine().then(setOrders).catch(() => setOrders([]));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const valid = await verifyPassword(password);
    if (!valid) {
      setError('Password does not match. Profile was not updated.');
      return;
    }
    try {
      await api.users.updateMe({
        ...form,
        date_of_birth: form.date_of_birth || null,
      });
      await refreshProfile();
      setEditing(false);
      setPassword('');
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    }
  };

  if (!profile) {
    return <div className="page-loading">Loading profile...</div>;
  }

  const profileComplete =
    profile.first_name && profile.last_name && profile.address_line1 && profile.phone;

  return (
    <div className="profile-page">
      <h1>My Profile</h1>
      <p className="meta-line">
        Email: {profile.email} · Status: {profile.status} · Role: {profile.role}
      </p>
      {!profileComplete && (
        <p className="form-warning">Please complete your profile details below.</p>
      )}

      {!editing ? (
        <div className="profile-view">
          <p>
            <strong>Name:</strong> {profile.first_name} {profile.last_name}
          </p>
          <p>
            <strong>Address:</strong> {profile.address_line1}
            {profile.address_line2 ? `, ${profile.address_line2}` : ''}, {profile.city},{' '}
            {profile.state} {profile.zip}, {profile.country}
          </p>
          <p>
            <strong>Phone:</strong> {profile.phone_isd} {profile.phone}
            {profile.whatsapp_linked ? ' (WhatsApp linked)' : ''}
          </p>
          <p>
            <strong>Date of birth:</strong> {profile.date_of_birth || '—'}
          </p>
          <button type="button" onClick={() => setEditing(true)}>
            Edit profile
          </button>
        </div>
      ) : (
        <form className="form-card profile-form" onSubmit={handleSave}>
          <div className="form-row">
            <label>
              First name
              <input
                value={form.first_name ?? ''}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                required
              />
            </label>
            <label>
              Last name
              <input
                value={form.last_name ?? ''}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                required
              />
            </label>
          </div>
          <label>
            Address line 1
            <input
              value={form.address_line1 ?? ''}
              onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
              required
            />
          </label>
          <label>
            Address line 2
            <input
              value={form.address_line2 ?? ''}
              onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
            />
          </label>
          <div className="form-row">
            <label>
              City
              <input
                value={form.city ?? ''}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
              />
            </label>
            <label>
              State
              <input
                value={form.state ?? ''}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Country
              <input
                value={form.country ?? ''}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                required
              />
            </label>
            <label>
              ZIP
              <input
                value={form.zip ?? ''}
                onChange={(e) => setForm({ ...form, zip: e.target.value })}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              ISD code
              <input
                value={form.phone_isd ?? ''}
                onChange={(e) => setForm({ ...form, phone_isd: e.target.value })}
                placeholder="+91"
              />
            </label>
            <label>
              Phone
              <input
                value={form.phone ?? ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </label>
          </div>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.whatsapp_linked ?? false}
              onChange={(e) => setForm({ ...form, whatsapp_linked: e.target.checked })}
            />
            Linked to WhatsApp
          </label>
          <label>
            Date of birth
            <input
              type="date"
              value={form.date_of_birth ?? ''}
              onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
            />
          </label>
          <label>
            Instagram ID
            <input
              value={form.instagram_id ?? ''}
              onChange={(e) => setForm({ ...form, instagram_id: e.target.value })}
            />
          </label>
          <label>
            Facebook ID
            <input
              value={form.facebook_id ?? ''}
              onChange={(e) => setForm({ ...form, facebook_id: e.target.value })}
            />
          </label>
          <label>
            Confirm password to save
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}
          <div className="form-actions">
            <button type="submit">Save changes</button>
            <button type="button" className="secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="orders-section">
        <h2>Past Orders</h2>
        {orders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Status</th>
                <th>Items</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id.slice(0, 8)}...</td>
                  <td>{order.status}</td>
                  <td>{order.items.length}</td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
