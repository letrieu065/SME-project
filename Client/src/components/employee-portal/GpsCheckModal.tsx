import { AlertCircle, CheckCircle2, Loader2, MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isMockMode } from '../../services/apiClient';
import type { GpsCheckPayload, TodayPersonalShift } from '../../types/employeePortal';
import { Modal } from '../common/Modal';

interface GpsCheckModalProps {
  isOpen: boolean;
  mode: 'check_in' | 'check_out';
  shift: TodayPersonalShift;
  onClose: () => void;
  onConfirm: (payload: GpsCheckPayload) => Promise<void>;
}

export function GpsCheckModal({
  isOpen,
  mode,
  shift,
  onClose,
  onConfirm,
}: GpsCheckModalProps) {
  const [gpsStatus, setGpsStatus] = useState<'checking' | 'ready' | 'error'>('checking');
  const [coords, setCoords] = useState<{ lat: number; lng: number; accuracy: number }>({
    lat: 20.9805,
    lng: 105.7874,
    accuracy: 15,
  });
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const watchCleanupRef = useRef<(() => void) | null>(null);

  const detectLocation = () => {
    watchCleanupRef.current?.();
    watchCleanupRef.current = null;

    setGpsStatus('checking');
    setErrorMessage('');

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      const TARGET_ACCURACY_METERS = 50;
      const WATCH_TIMEOUT_MS = 6000;
      let bestSample: { lat: number; lng: number; accuracy: number } | null = null;
      let settled = false;

      const cleanup = () => {
        if (settled) return;
        settled = true;
        navigator.geolocation.clearWatch(watchId);
        window.clearTimeout(timeoutId);
        watchCleanupRef.current = null;
      };

      const finishWithSample = (sample: { lat: number; lng: number; accuracy: number }) => {
        cleanup();
        setCoords(sample);
        setGpsStatus('ready');
      };

      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const sample = {
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
            accuracy: Math.round(pos.coords.accuracy || 15),
          };
          if (!bestSample || sample.accuracy < bestSample.accuracy) {
            bestSample = sample;
          }
          if (sample.accuracy <= TARGET_ACCURACY_METERS) {
            finishWithSample(sample);
          }
        },
        (err) => {
          if (bestSample) {
            finishWithSample(bestSample);
            return;
          }
          cleanup();
          if (isMockMode) {
            setCoords({ lat: 20.9805, lng: 105.7874, accuracy: 15 });
            setGpsStatus('ready');
          } else {
            setGpsStatus('error');
            setErrorMessage(
              err.code === err.PERMISSION_DENIED
                ? 'Bạn đã từ chối quyền truy cập vị trí. Vui lòng bật quyền vị trí trên trình duyệt và thử lại.'
                : 'Không thể xác định vị trí GPS. Vui lòng kiểm tra kết nối mạng/GPS và thử lại.',
            );
          }
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: WATCH_TIMEOUT_MS },
      );

      const timeoutId = window.setTimeout(() => {
        if (bestSample) {
          finishWithSample(bestSample);
        } else {
          cleanup();
          if (isMockMode) {
            setCoords({ lat: 20.9805, lng: 105.7874, accuracy: 15 });
            setGpsStatus('ready');
          } else {
            setGpsStatus('error');
            setErrorMessage('Không thể xác định vị trí GPS. Vui lòng kiểm tra kết nối mạng/GPS và thử lại.');
          }
        }
      }, WATCH_TIMEOUT_MS);

      watchCleanupRef.current = cleanup;
    } else if (isMockMode) {
      setGpsStatus('ready');
    } else {
      setGpsStatus('error');
      setErrorMessage('Trình duyệt không hỗ trợ định vị GPS.');
    }
  };

  useEffect(() => {
    if (isOpen) {
      setIsSubmitting(false);
      detectLocation();
    } else {
      watchCleanupRef.current?.();
    }
    return () => {
      watchCleanupRef.current?.();
    };
  }, [isOpen]);

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await onConfirm({
        latitude: coords.lat,
        longitude: coords.lng,
        accuracy: coords.accuracy,
        locationLabel: shift.locationName,
      });
      onClose();
    } catch (error) {
      setGpsStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không xác định được vị trí chấm công.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSimulateGpsError = async () => {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await onConfirm({
        latitude: 0,
        longitude: 0,
        locationLabel: shift.locationName,
        simulateError: true,
      });
    } catch (error) {
      setGpsStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không xác định được vị trí. Vui lòng thử lại.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCheckIn = mode === 'check_in';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isCheckIn ? 'Xác nhận vào ca' : 'Xác nhận ra ca'}
      subtitle="Kiểm tra vị trí chấm công"
      maxWidthClass="max-w-[520px]"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          {isMockMode ? (
            <button
              type="button"
              onClick={handleSimulateGpsError}
              disabled={isSubmitting}
              className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-3 text-[12px] font-medium text-[#526478] hover:bg-slate-50"
            >
              Không xác định được vị trí
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
            >
              Hủy
            </button>
            {gpsStatus === 'error' ? (
              <button
                type="button"
                onClick={detectLocation}
                className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
              >
                Thử lại
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirm}
                disabled={gpsStatus === 'checking' || isSubmitting}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>{isCheckIn ? 'Xác nhận vào ca' : 'Xác nhận ra ca'}</span>
              </button>
            )}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4 pb-3 text-[14px]">
        <div className="rounded-[10px] bg-[#f5f7fa] p-4">
          <p className="text-[16px] font-bold text-[#243447]">
            {shift.shiftName} · {shift.dateLabel || new Date().toLocaleDateString('vi-VN')}
          </p>
          <div className="mt-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-[#526478]">Thời gian ca</span>
              <span className="font-medium text-[#243447]">{shift.timeRange}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#526478]">Địa điểm</span>
              <span className="text-[#243447]">{shift.locationName}</span>
            </div>
          </div>
        </div>

        <p className="text-[13px] text-[#526478]">
          Cho phép trình duyệt truy cập vị trí khi chấm công.
        </p>

        {gpsStatus === 'checking' ? (
          <div className="flex items-center gap-2 rounded-[8px] bg-[#e6faff] px-3.5 py-2.5 text-[13px] text-[#247b95]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Đang xác định vị trí GPS...</span>
          </div>
        ) : gpsStatus === 'error' ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[8px] bg-[#dc5252]/10 px-3.5 py-3 text-[13px] text-[#dc5252]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Không thể chấm công</p>
              <p className="mt-0.5">{errorMessage}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-[8px] bg-[#dcfce7]/70 px-3.5 py-2.5 text-[13px] font-medium text-[#15803d]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              <span>Vị trí hợp lệ · Trong phạm vi cho phép</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[12px] text-[#526478]">
              <MapPin className="h-3.5 w-3.5" />
              {coords.lat}, {coords.lng}
            </span>
          </div>
        )}
      </div>
    </Modal>
  );
}
