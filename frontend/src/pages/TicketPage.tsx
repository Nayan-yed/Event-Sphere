import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Building2,
  CheckCircle2,
  Copy,
  Download,
  Printer,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { RegistrationItem } from '../types';
import { formatDateTime, formatEventDate } from '../utils/format';
import { useToast } from '../context/ToastContext';

export function TicketPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [registration, setRegistration] = useState<RegistrationItem | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    api
      .getRegistration(id)
      .then(async (reg) => {
        if (!active) return;
        setRegistration(reg);
        // Security: QR code encodes ONLY the opaque unique Registration ID (no PII or secrets)
        const dataUrl = await QRCode.toDataURL(reg.id, {
          width: 320,
          margin: 2,
          color: {
            dark: '#090F22',
            light: '#FFFFFF',
          },
          errorCorrectionLevel: 'M',
        });
        if (active) setQrDataUrl(dataUrl);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Ticket not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleCopyId = async () => {
    if (!registration) return;
    await navigator.clipboard.writeText(registration.id);
    showToast(`Copied Ticket ID: ${registration.id}`, 'success');
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl || !registration) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `EventSphere-Ticket-${registration.id}.png`;
    link.click();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="glass-card h-96 animate-pulse bg-slate-900/50" />
      </div>
    );
  }

  if (error || !registration) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="glass-card p-10">
          <AlertCircle className="h-12 w-12 text-rose-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">{error || 'Ticket not found'}</h2>
          <Link to="/tickets" className="btn-primary mt-6">
            Back to My Tickets
          </Link>
        </div>
      </div>
    );
  }

  const ev = registration.event;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex items-center justify-between gap-4 mb-6 print:hidden">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Tickets
        </Link>

        <div className="flex items-center gap-2">
          <button type="button" onClick={handleCopyId} className="btn-secondary !py-2 text-xs">
            <Copy className="h-3.5 w-3.5" />
            Copy ID
          </button>
          <button type="button" onClick={handleDownloadQr} className="btn-secondary !py-2 text-xs">
            <Download className="h-3.5 w-3.5" />
            Save QR
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary !py-2 text-xs"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Digital Boarding-Pass Style Ticket */}
      <div className="rounded-3xl overflow-hidden border border-indigo-500/35 bg-gradient-to-br from-slate-900 via-navy-900 to-indigo-950/80 shadow-2xl shadow-indigo-950/60">
        {/* Top Gradient Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-white" />
            <span className="text-sm font-extrabold tracking-wide uppercase text-white">
              EventSphere Digital Pass
            </span>
          </div>
          {registration.checkedIn ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-200/40 px-3 py-1 text-xs font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Checked In · {formatDateTime(registration.checkedInAt)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-xs font-bold text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
              Valid Entry Pass
            </span>
          )}
        </div>

        {/* Ticket Body */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-dashed divide-slate-700/90">
          {/* Left: Event & Attendee Details */}
          <div className="md:col-span-2 p-6 sm:p-8 space-y-6">
            <div>
              {ev?.category && (
                <span className="inline-block rounded-full bg-indigo-500/15 border border-indigo-400/30 px-3 py-0.5 text-xs font-semibold text-indigo-300 mb-2">
                  {ev.category}
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {ev?.title ?? 'Event Pass'}
              </h1>
              {ev?.organizerName && (
                <p className="text-xs text-slate-400 mt-1">Hosted by {ev.organizerName}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">Date</div>
                  <div className="font-semibold text-slate-100">
                    {ev ? formatEventDate(ev.date) : '—'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-purple-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">Time</div>
                  <div className="font-semibold text-slate-100">{ev?.time ?? '—'}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Building2 className="h-4 w-4 text-cyan-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">Venue</div>
                  <div className="font-semibold text-slate-100">{ev?.venue ?? '—'}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">Location</div>
                  <div className="font-semibold text-slate-100">{ev?.location ?? '—'}</div>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-800/90 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500">Attendee</div>
                <div className="text-base font-bold text-white">{registration.attendeeName}</div>
                <div className="text-xs text-slate-400">{registration.attendeeEmail}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-500">
                  Registration ID
                </div>
                <div className="font-mono text-base font-bold text-indigo-300">
                  {registration.id}
                </div>
                <div className="text-xs text-slate-500">
                  Issued {formatDateTime(registration.createdAt)}
                </div>
              </div>
            </div>
          </div>

          {/* Right: QR Code Panel */}
          <div className="p-6 sm:p-8 flex flex-col items-center justify-center bg-slate-950/45 text-center">
            <div className="rounded-2xl bg-white p-3.5 shadow-xl shadow-black/40">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR code for ticket ${registration.id}`}
                  className="h-44 w-44"
                />
              ) : (
                <div className="h-44 w-44 bg-slate-200 animate-pulse rounded-lg" />
              )}
            </div>
            <div className="mt-4 font-mono text-sm font-bold tracking-wider text-white">
              {registration.id}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400 max-w-[190px]">
              Scan this QR code at the venue entrance. Encodes only your opaque ticket ID.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
