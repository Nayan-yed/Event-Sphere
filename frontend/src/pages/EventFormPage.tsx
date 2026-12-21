import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Save, Image as ImageIcon, Sparkles } from 'lucide-react';
import { api, ApiError } from '../services/api';
import { EVENT_CATEGORIES, EventCategory, EventStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EventPoster } from '../components/EventPoster';

export function EventFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('Hackathon');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('2027-01-15');
  const [time, setTime] = useState('10:00 AM');
  const [venue, setVenue] = useState('');
  const [location, setLocation] = useState('');
  const [organizerName, setOrganizerName] = useState(user.name);
  const [organizerEmail, setOrganizerEmail] = useState(user.email);
  const [capacity, setCapacity] = useState(100);
  const [posterUrl, setPosterUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<EventStatus>('published');

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    api
      .getEvent(id)
      .then((ev) => {
        if (!active) return;
        setTitle(ev.title);
        setCategory(ev.category);
        setDescription(ev.description);
        setDate(ev.date);
        setTime(ev.time);
        setVenue(ev.venue);
        setLocation(ev.location);
        setOrganizerName(ev.organizerName);
        setOrganizerEmail(ev.organizerEmail);
        setCapacity(ev.capacity);
        setPosterUrl(ev.posterUrl);
        setTagsInput(ev.tags.join(', '));
        setFeatured(ev.featured);
        setStatus(ev.status);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load event');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handlePosterFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await api.uploadPoster(file);
      setPosterUrl(res.url);
      showToast('Poster uploaded successfully', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Poster upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      title: title.trim(),
      category,
      description: description.trim(),
      date,
      time: time.trim(),
      venue: venue.trim(),
      location: location.trim(),
      organizerName: organizerName.trim(),
      organizerEmail: organizerEmail.trim(),
      capacity: Number(capacity),
      posterUrl: posterUrl.trim(),
      featured,
      status,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (isEditing && id) {
        const updated = await api.updateEvent(id, payload);
        showToast(`Updated "${updated.title}"`, 'success');
        navigate(`/events/${updated.id}`);
      } else {
        const created = await api.createEvent(payload);
        showToast(`Published "${created.title}"!`, 'success');
        navigate(`/events/${created.id}`);
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Failed to save event';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="glass-card h-[520px] animate-pulse bg-slate-900/50" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <Link
        to="/organizer/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Events
      </Link>

      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-purple-400">
          {isEditing ? 'Edit Event' : 'New Event'}
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">
          {isEditing ? 'Update Event Details' : 'Create a New Event'}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure your event schedule, venue, capacity, and poster image.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Poster Upload Section */}
        <div className="glass-card p-6">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
            <ImageIcon className="h-4 w-4 text-indigo-400" />
            Event Poster
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="rounded-xl overflow-hidden border border-slate-800 h-44 bg-slate-950">
              <EventPoster
                src={posterUrl}
                alt={title || 'Event poster preview'}
                category={category}
                className="h-full w-full"
              />
            </div>

            <div className="space-y-3">
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 hover:border-indigo-500/70 bg-slate-950/60 p-5 cursor-pointer transition-colors">
                <Upload className="h-6 w-6 text-indigo-400 mb-2" />
                <span className="text-xs font-semibold text-slate-200">
                  {uploading ? 'Uploading poster...' : 'Upload Poster Image (PNG, JPG, WEBP)'}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">Max 5MB · Saved locally</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handlePosterFileChange}
                  className="hidden"
                  disabled={uploading}
                />
              </label>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Or paste an image URL
                </label>
                <input
                  type="text"
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="input-field text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Core Event Details */}
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-400" />
            Event Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Event Title *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cloud Native Builders Summit 2027"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="input-field"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Total Capacity (Seats) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={100000}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Event Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Start Time *
              </label>
              <input
                type="text"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="e.g. 09:30 AM"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Venue *</label>
              <input
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="e.g. Tech Innovation Center, Hall B"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                City / Location *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bengaluru, India or Online"
                className="input-field"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Description *
              </label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what attendees will experience, agenda highlights, speakers, or prerequisites..."
                className="input-field resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Organizer Name *
              </label>
              <input
                type="text"
                required
                value={organizerName}
                onChange={(e) => setOrganizerName(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Organizer Email *
              </label>
              <input
                type="email"
                required
                value={organizerEmail}
                onChange={(e) => setOrganizerEmail(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. TypeScript, AWS, Serverless, Networking"
                className="input-field"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
                />
                Feature on Homepage
              </label>

              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-400">Status:</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EventStatus)}
                  className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link to="/organizer/events" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={saving || uploading} className="btn-primary px-6">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Event'}
          </button>
        </div>
      </form>
    </div>
  );
}
