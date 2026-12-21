import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Keyboard,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { CheckInResponse, EventItem } from '../types';
import { useToast } from '../context/ToastContext';

interface ScanHistoryEntry {
  id: string;
  registrationId: string;
  status: CheckInResponse['status'];
  message: string;
  attendeeName?: string;
  timestamp: string;
}

const SCANNER_ELEMENT_ID = 'eventsphere-qr-reader';

export function QrCheckInPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState(searchParams.get('eventId') || 'all');
  const [manualId, setManualId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<CheckInResponse | null>(null);
  const [history, setHistory] = useState<ScanHistoryEntry[]>([]);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScannedRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const selectedEventIdRef = useRef(selectedEventId);

  useEffect(() => {
    selectedEventIdRef.current = selectedEventId;
  }, [selectedEventId]);

  useEffect(() => {
    api
      .getEvents({ status: 'all' })
      .then(setEvents)
      .catch(() => {});
  }, []);

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  const processTicketId = async (rawCode: string) => {
    const cleanId = rawCode.trim().toUpperCase();
    if (!cleanId) return;

    setSubmitting(true);
    try {
      const result = await api.checkInTicket({
        registrationId: cleanId,
        eventId: selectedEventIdRef.current !== 'all' ? selectedEventIdRef.current : undefined,
      });

      setLastResult(result);
      setHistory((prev) => [
        {
          id: `${Date.now()}-${cleanId}`,
          registrationId: cleanId,
          status: result.status,
          message: result.message,
          attendeeName: result.registration?.attendeeName,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        },
        ...prev.slice(0, 14),
      ]);

      if (result.status === 'checked_in') {
        showToast(result.message, 'success');
      } else if (result.status === 'already_checked_in') {
        showToast(result.message, 'warning');
      } else {
        showToast(result.message, 'error');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Check-in validation failed';
      setLastResult({ status: 'invalid', message: msg });
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      await stopCamera();
      const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 230, height: 230 } },
        (decodedText) => {
          const now = Date.now();
          const normalized = decodedText.trim().toUpperCase();
          if (
            lastScannedRef.current.code === normalized &&
            now - lastScannedRef.current.time < 3500
          ) {
            return;
          }
          lastScannedRef.current = { code: normalized, time: now };
          void processTicketId(normalized);
        },
        () => {
          // Ignore frame-by-frame decode misses
        },
      );
      setCameraActive(true);
    } catch (err) {
      setCameraActive(false);
      setCameraError(
        err instanceof Error
          ? `Camera unavailable (${err.message}). Use Manual Registration ID entry below.`
          : 'Unable to access camera. Use Manual Registration ID entry below.',
      );
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    await processTicketId(manualId);
    setManualId('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Venue Gate Control
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">QR Ticket Check-In</h1>
          <p className="mt-1 text-sm text-slate-400">
            Scan attendee QR passes or enter a Registration ID manually for instant backend
            verification.
          </p>
        </div>

        <div className="w-full md:w-72">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Scope Check-in to Event
          </label>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="input-field text-xs"
          >
            <option value="all" className="bg-slate-900">
              All Events (Universal Gate)
            </option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id} className="bg-slate-900">
                {ev.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Scanner + Manual Entry */}
        <div className="space-y-6">
          {/* Camera Scanner Card */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <QrCode className="h-5 w-5 text-indigo-400" />
                Camera QR Scanner
              </h2>
              {cameraActive ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                >
                  <CameraOff className="h-4 w-4" />
                  Stop Camera
                </button>
              ) : (
                <button type="button" onClick={startCamera} className="btn-primary !py-1.5 text-xs">
                  <Camera className="h-4 w-4" />
                  Start Camera
                </button>
              )}
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 min-h-[260px] flex items-center justify-center">
              <div id={SCANNER_ELEMENT_ID} className="w-full" />
              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <Camera className="h-10 w-10 text-slate-600 mb-3" />
                  <p className="text-sm font-medium text-slate-300">Camera scanner is idle</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Click &ldquo;Start Camera&rdquo; to scan attendee QR passes, or use the manual
                    Ticket ID entry below.
                  </p>
                </div>
              )}
            </div>

            {cameraError && (
              <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-950/40 p-3 text-xs text-amber-200">
                {cameraError}
              </div>
            )}
          </div>

          {/* Manual Entry Fallback */}
          <div className="glass-card p-6 border-indigo-500/25">
            <h2 className="text-base font-bold text-white flex items-center gap-2 mb-1">
              <Keyboard className="h-5 w-5 text-purple-400" />
              Manual Registration ID Fallback
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Type or paste a ticket ID (e.g. <span className="font-mono text-indigo-300">EVT-DEMO-1003</span>) to validate and check in directly.
            </p>

            <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="EVT-XXXX-XXXX"
                className="input-field font-mono uppercase tracking-wider"
                required
              />
              <button
                type="submit"
                disabled={submitting || !manualId.trim()}
                className="btn-primary shrink-0"
              >
                <ShieldCheck className="h-4 w-4" />
                {submitting ? 'Validating...' : 'Validate & Check In'}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Live Verification Result + Recent Scan History */}
        <div className="space-y-6">
          {/* Verification Result Banner */}
          <div className="glass-card p-6 min-h-[210px] flex flex-col justify-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Latest Verification Result
            </div>

            {!lastResult ? (
              <div className="text-center py-6">
                <ShieldCheck className="h-10 w-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400">
                  Scan a QR pass or submit a Registration ID to see verification status here.
                </p>
              </div>
            ) : (
              <div
                className={`rounded-2xl border p-5 animate-slide-up ${
                  lastResult.status === 'checked_in'
                    ? 'border-emerald-500/40 bg-emerald-950/40'
                    : lastResult.status === 'already_checked_in'
                      ? 'border-amber-500/40 bg-amber-950/40'
                      : 'border-rose-500/40 bg-rose-950/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  {lastResult.status === 'checked_in' && (
                    <CheckCircle2 className="h-7 w-7 text-emerald-400 shrink-0" />
                  )}
                  {lastResult.status === 'already_checked_in' && (
                    <AlertTriangle className="h-7 w-7 text-amber-400 shrink-0" />
                  )}
                  {lastResult.status === 'invalid' && (
                    <XCircle className="h-7 w-7 text-rose-400 shrink-0" />
                  )}

                  <div className="space-y-1">
                    <div className="text-base font-bold text-white">
                      {lastResult.status === 'checked_in'
                        ? 'Access Granted — Checked In'
                        : lastResult.status === 'already_checked_in'
                          ? 'Duplicate Check-In Blocked'
                          : 'Invalid Ticket'}
                    </div>
                    <p className="text-sm text-slate-200">{lastResult.message}</p>

                    {lastResult.registration && (
                      <div className="pt-3 mt-3 border-t border-white/10 text-xs text-slate-300 space-y-1">
                        <div>
                          <span className="text-slate-400">Attendee:</span>{' '}
                          <span className="font-semibold text-white">
                            {lastResult.registration.attendeeName}
                          </span>{' '}
                          ({lastResult.registration.attendeeEmail})
                        </div>
                        <div>
                          <span className="text-slate-400">Ticket ID:</span>{' '}
                          <span className="font-mono text-indigo-300">
                            {lastResult.registration.id}
                          </span>
                        </div>
                        {lastResult.registration.event && (
                          <div>
                            <span className="text-slate-400">Event:</span>{' '}
                            <span className="font-semibold text-white">
                              {lastResult.registration.event.title}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Scan Activity Log */}
          <div className="glass-card p-6">
            <h2 className="text-base font-bold text-white mb-4">Session Scan Log</h2>

            {history.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-6">
                No tickets scanned in this session yet.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-indigo-300">
                          {item.registrationId}
                        </span>
                        {item.attendeeName && (
                          <span className="text-white font-medium truncate">
                            {item.attendeeName}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 truncate mt-0.5">{item.message}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-semibold ${
                        item.status === 'checked_in'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : item.status === 'already_checked_in'
                            ? 'bg-amber-500/15 text-amber-200'
                            : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {item.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
