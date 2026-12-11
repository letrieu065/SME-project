import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { AttendanceQualityCard } from '../components/dashboard/AttendanceQualityCard';
import { KpiCard } from '../components/dashboard/KpiCard';
import { PendingRequestsCard } from '../components/dashboard/PendingRequestsCard';
import { ScheduleCalendarSection } from '../components/dashboard/ScheduleCalendarSection';
import { TodayScheduleCard } from '../components/dashboard/TodayScheduleCard';
import { dashboardService } from '../services/dashboardService';
import type { AsyncStatus } from '../types/common';
import type { DashboardOverviewData } from '../types/dashboard';

export function DashboardPage() {
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const loadDashboard = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const overview = await dashboardService.getDashboardOverview();
      setData(overview);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Không thể tải dữ liệu tổng quan quản lý.',
      );
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title & Subtitle */}
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] font-bold leading-tight text-[#243447]">
          Tổng quan quản lý
        </h1>
        <p className="text-[15px] font-normal text-[#526478]">
          Theo dõi nhân sự, lịch làm việc và yêu cầu của bộ phận.
        </p>
      </div>

      {status === 'loading' ? (
        <LoadingState variant="page" label="Đang tải dữ liệu tổng quan..." />
      ) : status === 'error' ? (
        <ErrorState
          title="Không thể tải tổng quan quản lý"
          message={errorMessage}
          onRetry={loadDashboard}
        />
      ) : data === null ? (
        <div className="rounded-[12px] bg-white">
          <EmptyState
            title="Chưa có dữ liệu tổng quan"
            description="Hệ thống chưa ghi nhận dữ liệu nhân sự và chấm công cho bộ phận."
          />
        </div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.kpis.map((kpi) => (
              <KpiCard key={kpi.id} item={kpi} />
            ))}
          </div>

          {/* Pending Requests (8 cols) + Today Shift (4 cols) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <PendingRequestsCard requests={data.pendingRequests} />
            </div>
            <div className="lg:col-span-4">
              <TodayScheduleCard todayShift={data.todayShift} />
            </div>
          </div>

          {/* Attendance Quality Bars */}
          <AttendanceQualityCard items={data.attendanceQuality} />

          {/* Calendar & Shift Breakdown */}
          <ScheduleCalendarSection
            schedules={data.calendarSchedules}
            defaultSelectedDateIso={data.defaultSelectedDateIso}
          />
        </>
      )}
    </div>
  );
}
