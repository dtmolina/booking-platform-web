'use client';

import { useState } from 'react';
import styles from '@/components/admin/Admin.module.css';
import { Field } from '@/components/ui/Field';
import { inviteStaff, updateStaff, useDemo, useStaffSession } from '@/lib/demo/store';
import type { StaffRole } from '@/lib/demo/types';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function StaffPage() {
  const { staff } = useDemo();
  const me = useStaffSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>('STAFF');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (me?.role !== 'ADMIN') {
    return <p className={styles.empty}>Only admins can manage staff.</p>;
  }

  const attempt = (fn: () => void, ok: string) => {
    try {
      fn();
      setMessage({ ok: true, text: ok });
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
    }
  };

  return (
    <>
      <div className={styles.pageHead}>
        <h1 className="vb-title1">Staff</h1>
      </div>
      {message && (
        <p
          className={`vb-alert ${message.ok ? 'vb-alert--ok' : 'vb-alert--error'}`}
          role="status"
          style={{ marginBottom: 16 }}
        >
          {message.text}
        </p>
      )}
      <div className={styles.twoCol}>
        <div className="vb-table-wrap">
          <table className="vb-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {staff.map((m) => (
                <tr key={m.id}>
                  <td>
                    {m.name}
                    {m.id === me.id && <span className={styles.sub}>You</span>}
                  </td>
                  <td>{m.email}</td>
                  <td>
                    <select
                      className="vb-select"
                      style={{ minHeight: 36, padding: '4px 30px 4px 8px', fontSize: 14 }}
                      aria-label={`Role for ${m.name}`}
                      value={m.role}
                      onChange={(e) =>
                        attempt(
                          () => updateStaff(m.id, { role: e.target.value as StaffRole }, me.id),
                          `${m.name} is now ${e.target.value === 'ADMIN' ? 'an admin' : 'staff'}.`,
                        )
                      }
                    >
                      <option value="ADMIN">Admin</option>
                      <option value="STAFF">Staff</option>
                    </select>
                  </td>
                  <td>
                    {!m.active ? (
                      <span className="vb-badge vb-badge--expired">Deactivated</span>
                    ) : m.invitePending ? (
                      <span className="vb-badge">Invite sent</span>
                    ) : (
                      <span className="vb-badge vb-badge--confirmed">Active</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="vb-link vb-small"
                      onClick={() =>
                        attempt(
                          () => updateStaff(m.id, { active: !m.active }, me.id),
                          `${m.name} ${m.active ? 'deactivated' : 'reactivated'}.`,
                        )
                      }
                    >
                      {m.active ? 'Deactivate' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form
          className="vb-panel vb-stack"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !EMAIL.test(email.trim())) {
              setMessage({ ok: false, text: 'Enter a name and a valid email address.' });
              return;
            }
            attempt(() => {
              inviteStaff(name, email, role);
              setName('');
              setEmail('');
            }, `Invite created. In the live system ${email.trim()} gets a link to set a password.`);
          }}
        >
          <h2 className="vb-title3">Invite a colleague</h2>
          <Field id="s-name" label="Name">
            <input
              id="s-name"
              className="vb-input"
              value={name}
              maxLength={120}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field id="s-email" label="Email">
            <input
              id="s-email"
              className="vb-input"
              type="email"
              value={email}
              maxLength={254}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field id="s-role" label="Role" hint="Admins also manage staff and rates.">
            <select
              id="s-role"
              className="vb-select"
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              aria-describedby="s-role-msg"
            >
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Admin</option>
            </select>
          </Field>
          <button type="submit" className="vb-btn">
            Send invite
          </button>
        </form>
      </div>
    </>
  );
}
