'use client';

import { useState } from 'react';
import styles from '@/components/admin/Admin.module.css';
import { DAY_BANDS, SESSIONS, SESSION_INFO } from '@/lib/demo/catalogue';
import { updateSpace, useDemo, useStaffSession } from '@/lib/demo/store';
import type { Space } from '@/lib/demo/types';

export default function SpacesAdminPage() {
  const { spaces } = useDemo();
  const staff = useStaffSession();
  const isAdmin = staff?.role === 'ADMIN';
  return (
    <>
      <div className={styles.pageHead}>
        <h1 className="vb-title1">Spaces &amp; rates</h1>
        {!isAdmin && <p className="vb-footnote">Only admins can change rates.</p>}
      </div>
      <div className="vb-stack">
        {spaces.map((s) => (
          <SpaceRates key={s.slug} space={s} editable={isAdmin} />
        ))}
      </div>
    </>
  );
}

function SpaceRates({ space, editable }: { space: Space; editable: boolean }) {
  const [draft, setDraft] = useState<Space['rates'] | null>(null);
  const [saved, setSaved] = useState(false);
  const rates = draft ?? space.rates;
  const invalid = SESSIONS.some((s) =>
    DAY_BANDS.some((b) => !(rates[s][b.id] >= 0 && rates[s][b.id] <= 100_000)),
  );

  return (
    <section className="vb-panel" aria-labelledby={`h-${space.slug}`}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          alignItems: 'start',
        }}
      >
        <div>
          <h2 id={`h-${space.slug}`} className="vb-title3">
            {space.name}
          </h2>
          <p className="vb-footnote">
            {space.kind} · up to {space.maxCapacity} guests
            {space.season ? ' · open May to September' : ''}
          </p>
        </div>
        <label className="vb-check">
          <input
            type="checkbox"
            checked={space.active}
            disabled={!editable}
            onChange={(e) => updateSpace(space.slug, { active: e.target.checked })}
          />
          <span>Taking bookings</span>
        </label>
      </div>
      <div className="vb-table-wrap" style={{ marginTop: 16 }}>
        <table className="vb-table">
          <thead>
            <tr>
              <th scope="col">Session</th>
              {DAY_BANDS.map((b) => (
                <th key={b.id} scope="col">
                  {b.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SESSIONS.map((s) => (
              <tr key={s}>
                <td>
                  {SESSION_INFO[s].label}{' '}
                  <span className="vb-muted tabular">{SESSION_INFO[s].hours}</span>
                </td>
                {DAY_BANDS.map((b) => (
                  <td key={b.id} className="num">
                    {editable ? (
                      <label>
                        <span className="visually-hidden">
                          {SESSION_INFO[s].label}, {b.label} rate in dollars
                        </span>
                        $
                        <input
                          className="vb-input tabular"
                          style={{ width: 96, minHeight: 36, padding: '4px 8px', marginLeft: 4 }}
                          inputMode="numeric"
                          value={String(rates[s][b.id])}
                          onChange={(e) => {
                            const n = Number(e.target.value.replace(/\D/g, '').slice(0, 6));
                            setSaved(false);
                            setDraft({ ...rates, [s]: { ...rates[s], [b.id]: n } });
                          }}
                        />
                      </label>
                    ) : (
                      `$${rates[s][b.id].toLocaleString('en-US')}`
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editable && (
        <div className="vb-btn-row" style={{ marginTop: 12, alignItems: 'center' }}>
          <button
            type="button"
            className="vb-btn vb-btn--sm"
            disabled={!draft || invalid}
            onClick={() => {
              updateSpace(space.slug, { rates });
              setDraft(null);
              setSaved(true);
            }}
          >
            Save rates
          </button>
          {draft && (
            <button
              type="button"
              className="vb-btn vb-btn--secondary vb-btn--sm"
              onClick={() => setDraft(null)}
            >
              Discard
            </button>
          )}
          {saved && (
            <span className="vb-footnote" role="status">
              Saved. New quotes use these rates; existing bookings keep their price.
            </span>
          )}
        </div>
      )}
    </section>
  );
}
