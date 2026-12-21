import { useState } from 'react'
import { COMPANY, PRESETS } from '../data'
import { usePlan } from '../store'
import { PageHeader, Reveal } from '../components/ui'
import { mailLink, planText, waLink } from '../lib/logic'

export default function Contact() {
  const { state, dispatch, setDrawerOpen } = usePlan()
  const [form, setForm] = useState({ name: state.client.name, phone: state.client.phone, type: state.eventType, date: state.eventDate, guests: state.guests, message: '' })
  const [sent, setSent] = useState(false)
  const up = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const text = [
    `Hello ${COMPANY.short}! New enquiry:`,
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    `Event: ${PRESETS[form.type].label}`,
    `Date: ${form.date || 'TBC'}`,
    `Guests: ${form.guests}`,
    form.message && `Message: ${form.message}`,
  ].filter(Boolean).join('\n')
  const submit = (e) => {
    e.preventDefault()
    dispatch({ type: 'client', patch: { name: form.name, phone: form.phone } })
    dispatch({ type: 'set', patch: { eventDate: form.date, guests: Math.min(600, Math.max(20, +form.guests || 20)) } })
    window.open(waLink(text), '_blank', 'noopener')
    setSent(true)
  }
  return (
    <>
      <PageHeader eyebrow="Contact & Enquiries" title="Let's plan something." script="karibu Belle Events" img="toast">
        Visit us on Nyerere Avenue, call us, or send an enquiry straight to our WhatsApp.
      </PageHeader>
      <section className="section contact-section">
        <div className="container contact-grid">
          <Reveal className="panel contact-form-wrap">
            <form onSubmit={submit} className="contact-form">
              <div className="field-row">
                <label className="field"><span>Name *</span><input required value={form.name} onChange={up('name')} autoComplete="name" /></label>
                <label className="field"><span>Phone *</span><input required type="tel" value={form.phone} onChange={up('phone')} autoComplete="tel" placeholder="+254…" /></label>
              </div>
              <div className="field-row">
                <label className="field"><span>Event type</span>
                  <select value={form.type} onChange={up('type')}>{Object.values(PRESETS).map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
                </label>
                <label className="field"><span>Date</span><input type="date" value={form.date} onChange={up('date')} /></label>
                <label className="field"><span>Guests</span><input type="number" min="20" max="600" value={form.guests} onChange={up('guests')} /></label>
              </div>
              <label className="field"><span>Tell us about your event</span><textarea rows={5} value={form.message} onChange={up('message')} placeholder="Theme, venue ideas, budget range…" /></label>
              <div className="row-gap wrap">
                <button className="btn btn-wa" type="submit">Send via WhatsApp</button>
                <a className="btn btn-ghost" href={mailLink(`Event enquiry: ${PRESETS[form.type].label}`, text)}>Send by email</a>
                <button type="button" className="btn btn-ghost" onClick={() => setDrawerOpen(true)}>Attach my event plan</button>
              </div>
              {sent && <p className="ok-msg" role="status">WhatsApp should have opened with your message. If it didn't, call us on {COMPANY.phone}.</p>}
            </form>
          </Reveal>
          <Reveal delay={0.1} className="contact-cards">
            <a className="contact-card" href={COMPANY.maps} target="_blank" rel="noreferrer"><small>Office</small><b>{COMPANY.address}</b><span>Open in Google Maps →</span></a>
            <a className="contact-card" href={COMPANY.phoneHref}><small>Call</small><b>{COMPANY.phone}</b><span>Tap to call →</span></a>
            <a className="contact-card wa" href={waLink(planText(state))} target="_blank" rel="noreferrer"><small>WhatsApp bookings</small><b>{COMPANY.whatsappDisplay}</b><span>Send my plan summary →</span></a>
            <a className="contact-card" href={`mailto:${COMPANY.email}`}><small>Email</small><b>{COMPANY.email}</b><span>Write to us →</span></a>
            <div className="contact-card socials-card"><small>Follow</small>
              <a href={COMPANY.instagram} target="_blank" rel="noreferrer">Instagram @belleeventsltd</a>
              <a href={COMPANY.facebook} target="_blank" rel="noreferrer">Facebook /belleeventsltd</a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
