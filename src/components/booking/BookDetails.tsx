'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Field, described } from '@/components/ui/Field';
import { ProgressSteps } from '@/components/ui/ProgressSteps';
import { QuoteRows } from '@/components/ui/QuoteRows';
import { Stepper } from '@/components/ui/Stepper';
import { sessionState } from '@/lib/demo/availability';
import { EXTRAS, MAX_SUITES, OCCASIONS, SESSION_INFO } from '@/lib/demo/catalogue';
import { formatShort } from '@/lib/demo/dates';
import { draftQuery, type Draft } from '@/lib/demo/draft';
import { formatDollars, formatMoney } from '@/lib/demo/money';
import { extraCents, quote } from '@/lib/demo/pricing';
import {
  SlotTakenError,
  availabilityContext,
  createBooking,
  useDemo,
  useHydrated,
} from '@/lib/demo/store';
import type { BookingExtras, Occasion } from '@/lib/demo/types';
import styles from './Booking.module.css';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?(?:[0-9][ -]?){6,19}[0-9]$/;

interface Form {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  occasion: Occasion;
  guests: string;
  layout: string;
  eventName: string;
  notes: string;
  hold: boolean;
  terms: boolean;
  offers: boolean;
}
type Errors = Partial<Record<keyof Form, string>>;

export function BookDetails({ slug, draft }: { slug: string; draft: Draft }) {
  const router = useRouter();
  const state = useDemo();
  const hydrated = useHydrated();
  const space = state.spaces.find((s) => s.slug === slug)!;
  const [form, setForm] = useState<Form>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    occasion: draft.occasion,
    guests: String(Math.min(draft.guests, space.maxCapacity)),
    layout: space.layouts[0].name,
    eventName: '',
    notes: '',
    hold: false,
    terms: false,
    offers: false,
  });
  const [extras, setExtras] = useState<BookingExtras>({
    dinner: draft.occasion === 'WEDDING',
    drinks: false,
    suites: draft.occasion === 'WEDDING' ? 2 : 0,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  if (!draft.date || !draft.session) {
    return (
      <>
        <ProgressSteps current={3} />
        <div className="vb-section vb-stack">
          <h1 className="vb-title2">Choose a date first</h1>
          <p className="vb-muted">Your date and session are missing. Pick them to continue.</p>
          <Link href={`/book/${slug}/date`} className="vb-btn">
            Choose a date
          </Link>
        </div>
      </>
    );
  }
  const date = draft.date;
  const session = draft.session;
  const layout = space.layouts.find((l) => l.name === form.layout) ?? space.layouts[0];
  const guestsNum = Number(form.guests);
  const guestsValid = Number.isInteger(guestsNum) && guestsNum >= 1;
  const q = quote(space, session, date, guestsValid ? guestsNum : 0, extras);
  const backHref = `/book/${slug}/date?${draftQuery({ ...draft, guests: guestsValid ? guestsNum : draft.guests, occasion: form.occasion, conflict: undefined })}`;

  function validate(f: Form, only?: keyof Form): Errors {
    const e: Errors = {};
    if (!f.firstName.trim()) e.firstName = 'Enter your first name';
    if (!f.lastName.trim()) e.lastName = 'Enter your last name';
    if (!EMAIL.test(f.email.trim())) e.email = 'Enter an email address like name@example.com';
    if (!PHONE.test(f.phone.trim())) e.phone = 'Enter a phone number with 7 to 20 digits';
    const g = Number(f.guests);
    const lay = space.layouts.find((l) => l.name === f.layout) ?? space.layouts[0];
    if (!Number.isInteger(g) || g < 1) e.guests = 'Enter the number of guests';
    else if (g > lay.guests) e.guests = `${lay.name} seats up to ${lay.guests}`;
    if (f.notes.length > 2000) e.notes = 'Keep special requests under 2,000 characters';
    if (!f.terms) e.terms = 'Please agree to the booking terms to continue';
    if (only) return e[only] ? { [only]: e[only] } : {};
    return e;
  }

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const blur = (key: keyof Form) => () =>
    setErrors((e) => ({ ...e, [key]: validate(form, key)[key] }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const booking = createBooking({
        spaceSlug: slug,
        date,
        session,
        guests: guestsNum,
        occasion: form.occasion,
        layout: layout.name,
        eventName: form.eventName.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        notes: form.notes.trim(),
        extras,
        hold: form.hold,
      });
      router.push(`/book/confirmation/${booking.reference}`);
    } catch (err) {
      setSubmitting(false);
      if (err instanceof SlotTakenError) {
        router.push(
          `/book/${slug}/date?${draftQuery({ ...draft, session: undefined, conflict: err.exclusive ? 'exclusive' : 'slot' })}`,
        );
      } else {
        throw err;
      }
    }
  }

  const stillOpen =
    !hydrated || sessionState(space, date, session, availabilityContext(state)) === 'OPEN';

  return (
    <>
      <ProgressSteps current={3} />
      <form className="vb-flow" onSubmit={submit} noValidate>
        <div className={styles.main}>
          {!stillOpen && (
            <p className="vb-alert vb-alert--warn" role="alert">
              This session is no longer available.{' '}
              <Link href={backHref} className="vb-link">
                Choose another date
              </Link>
            </p>
          )}
          <section className={styles.formSection} aria-labelledby="about-h">
            <h1 id="about-h" className="vb-title1">
              About you
            </h1>
            <div className="vb-form-grid">
              <Field id="f-firstName" label="First name" required error={errors.firstName}>
                <input
                  className="vb-input"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(e) => set('firstName', e.target.value)}
                  onBlur={blur('firstName')}
                  maxLength={60}
                  {...described('f-firstName', errors.firstName)}
                />
              </Field>
              <Field id="f-lastName" label="Last name" required error={errors.lastName}>
                <input
                  className="vb-input"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={(e) => set('lastName', e.target.value)}
                  onBlur={blur('lastName')}
                  maxLength={60}
                  {...described('f-lastName', errors.lastName)}
                />
              </Field>
              <Field id="f-email" label="Email" required error={errors.email}>
                <input
                  className="vb-input"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  onBlur={blur('email')}
                  maxLength={254}
                  {...described('f-email', errors.email)}
                />
              </Field>
              <Field id="f-phone" label="Phone" required error={errors.phone}>
                <input
                  className="vb-input"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  onBlur={blur('phone')}
                  maxLength={24}
                  {...described('f-phone', errors.phone)}
                />
              </Field>
              <Field id="f-company" label="Company (optional)">
                <input
                  className="vb-input"
                  autoComplete="organization"
                  value={form.company}
                  onChange={(e) => set('company', e.target.value)}
                  maxLength={120}
                  id="f-company"
                />
              </Field>
            </div>
          </section>

          <section className={styles.formSection} aria-labelledby="event-h">
            <h2 id="event-h" className="vb-title3">
              Your event
            </h2>
            <div className="vb-form-grid">
              <Field id="f-occasion" label="Occasion" required>
                <select
                  id="f-occasion"
                  className="vb-select"
                  value={form.occasion}
                  onChange={(e) => set('occasion', e.target.value as Occasion)}
                >
                  {OCCASIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                id="f-guests"
                label="Guests"
                required
                error={errors.guests}
                hint={`${layout.name.replace(/ \(.*\)/, '')} layout seats up to ${layout.guests}`}
              >
                <input
                  className="vb-input tabular"
                  inputMode="numeric"
                  value={form.guests}
                  onChange={(e) => set('guests', e.target.value.replace(/\D/g, '').slice(0, 4))}
                  onBlur={blur('guests')}
                  {...described('f-guests', errors.guests, true)}
                />
              </Field>
              <Field id="f-layout" label="Layout" required>
                <select
                  id="f-layout"
                  className="vb-select"
                  value={form.layout}
                  onChange={(e) => {
                    set('layout', e.target.value);
                    setErrors((x) => ({ ...x, guests: undefined }));
                  }}
                >
                  {space.layouts.map((l) => (
                    <option key={l.name} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="f-eventName" label="Event name (optional)">
                <input
                  id="f-eventName"
                  className="vb-input"
                  value={form.eventName}
                  onChange={(e) => set('eventName', e.target.value)}
                  maxLength={120}
                  placeholder="Morgan & Lee wedding"
                />
              </Field>
              <Field
                id="f-notes"
                label="Special requests (optional)"
                className="vb-span-2"
                error={errors.notes}
                hint="Up to 2,000 characters"
              >
                <textarea
                  className="vb-textarea"
                  value={form.notes}
                  onChange={(e) => set('notes', e.target.value)}
                  onBlur={blur('notes')}
                  placeholder="Vegetarian menu for 12 guests, ceremony on the terrace if dry…"
                  {...described('f-notes', errors.notes, true)}
                />
              </Field>
            </div>
          </section>

          <section className={styles.formSection} aria-labelledby="extras-h">
            <h2 id="extras-h" className="vb-title3">
              Extras
            </h2>
            <div className="vb-choices">
              {EXTRAS.map((x) => {
                const checked = x.id === 'suites' ? extras.suites > 0 : extras[x.id];
                const cents = extraCents(x.id, extras, guestsValid ? guestsNum : 0);
                return (
                  <div key={x.id} className="vb-choice">
                    <span className="vb-check" style={{ marginTop: 0 }}>
                      <input
                        type="checkbox"
                        id={`x-${x.id}`}
                        checked={checked}
                        onChange={(e) =>
                          setExtras((v) =>
                            x.id === 'suites'
                              ? { ...v, suites: e.target.checked ? Math.max(1, v.suites) : 0 }
                              : { ...v, [x.id]: e.target.checked },
                          )
                        }
                      />
                    </span>
                    <label htmlFor={`x-${x.id}`} style={{ cursor: 'pointer' }}>
                      <span className="vb-choice__title">{x.name}</span>
                      <span className="vb-choice__desc" style={{ display: 'block' }}>
                        {formatDollars(x.unitCents)} {x.unit}
                        {x.perGuest && checked && guestsValid ? ` · ${guestsNum} guests` : ''}
                      </span>
                    </label>
                    <span className="vb-choice__aside">
                      {x.id === 'suites' ? (
                        <Stepper
                          label="Suites"
                          value={extras.suites}
                          min={0}
                          max={MAX_SUITES}
                          onChange={(n) => setExtras((v) => ({ ...v, suites: n }))}
                        />
                      ) : checked ? (
                        formatDollars(cents)
                      ) : (
                        `${formatDollars(x.unitCents)} pp`
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className={styles.formSection} aria-labelledby="proceed-h">
            <h2 id="proceed-h" className="vb-title3">
              How would you like to proceed?
            </h2>
            <div className="vb-choices" role="radiogroup" aria-labelledby="proceed-h">
              <label className="vb-choice">
                <input
                  type="radio"
                  name="proceed"
                  checked={!form.hold}
                  onChange={() => set('hold', false)}
                />
                <span>
                  <span className="vb-choice__title">Request to book</span>
                  <span className="vb-choice__desc" style={{ display: 'block' }}>
                    We review and confirm within 2 working days.
                  </span>
                </span>
                <span />
              </label>
              <label className="vb-choice">
                <input
                  type="radio"
                  name="proceed"
                  checked={form.hold}
                  onChange={() => set('hold', true)}
                />
                <span>
                  <span className="vb-choice__title">Place a free 7-day hold</span>
                  <span className="vb-choice__desc" style={{ display: 'block' }}>
                    Reserve the date while you plan a viewing.
                  </span>
                </span>
                <span />
              </label>
            </div>
            <div className={styles.terms}>
              <label className="vb-check">
                <input
                  type="checkbox"
                  id="f-terms"
                  checked={form.terms}
                  onChange={(e) => set('terms', e.target.checked)}
                  aria-invalid={errors.terms ? true : undefined}
                  aria-describedby={errors.terms ? 'f-terms-msg' : undefined}
                />
                <span>
                  I agree to the booking terms and cancellation policy.{' '}
                  <span aria-hidden="true">*</span>
                </span>
              </label>
              {errors.terms && (
                <p className="vb-error" id="f-terms-msg" role="alert">
                  {errors.terms}
                </p>
              )}
              <label className="vb-check">
                <input
                  type="checkbox"
                  checked={form.offers}
                  onChange={(e) => set('offers', e.target.checked)}
                />
                <span>Send me seasonal offers (optional)</span>
              </label>
            </div>
          </section>
        </div>

        <aside className="vb-flow__aside" aria-label="Summary">
          <div className="vb-panel">
            <div className={`${styles.summaryHead} vb-hide-compact`}>
              <p className="vb-footnote">Summary</p>
              <h2 className="vb-title3">{space.name}</h2>
              <p className="vb-footnote">
                {formatShort(date)} · {SESSION_INFO[session].label}
                {guestsValid ? ` · ${guestsNum} guests` : ''}
              </p>
            </div>
            <div className="vb-hide-compact">
              <QuoteRows q={q} showDeposit />
            </div>
            <p className="vb-show-compact vb-small">
              {space.name} · Estimated total{' '}
              <strong className="tabular">{formatMoney(q.totalCents)}</strong>
            </p>
            <div className={styles.cta}>
              <button
                type="submit"
                className="vb-btn vb-btn--lg vb-btn--block"
                disabled={submitting || !stillOpen}
              >
                {form.hold ? 'Place free hold' : 'Send booking request'}
              </button>
            </div>
            <p className="vb-footnote">
              No payment is taken online.{' '}
              <Link href={backHref} className="vb-link vb-hide-compact">
                Change date
              </Link>
            </p>
          </div>
        </aside>
      </form>
    </>
  );
}
