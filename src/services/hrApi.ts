import { apiGet, apiPost, apiFetch, authHeaders } from '@/utils/api';
import type {
  TimeEntry,
  LeaveRequest as UiLeaveRequest,
  InventoryItem,
  Employee,
  ApiResponse,
  ApiAttendanceRecord,
  ApiLeaveRequest,
  ApiInventoryItem,
  ApiEmployee,
  ApiUserEntity,
} from '@/utils/types';

// ==================== Attendance / Time-tracking ====================

export async function clockIn(employeeId?: number | string, token?: string) {
  const path = employeeId
    ? `/employee/attendance/clock-in/${employeeId}`
    : '/employee/attendance/clock-in';
  return apiPost<ApiResponse<TimeEntry>>(path, undefined, {
    headers: authHeaders(token),
  });
}

export async function clockOut(employeeId?: number | string, token?: string) {
  const path = employeeId
    ? `/employee/attendance/clock-out/${employeeId}`
    : '/employee/attendance/clock-out';
  return apiPost<ApiResponse<TimeEntry>>(path, undefined, {
    headers: authHeaders(token),
  });
}

function mapApiAttendanceRecord(api: ApiAttendanceRecord): TimeEntry {
  return {
    id: api.id,
    employeeId: api.employee?.id ?? 0,
    date: api.date,
    clockIn: api.clockInTime ?? '',
    clockOut: api.clockOutTime ?? '',
    totalHours:
      api.clockInTime && api.clockOutTime
        ? (new Date(api.clockOutTime).getTime() -
            new Date(api.clockInTime).getTime()) /
          3600000
        : 0,
    status: api.status?.toLowerCase() as TimeEntry['status'],
    method: 'manual', // backend has no method → default
    location: '', // backend has no location → default
  };
}

// ✅ FIX: if no employeeId, call `/employee/attendance` (not `/attendance/undefined`)
export async function getAttendance(
  employeeId?: number | string,
  token?: string,
): Promise<TimeEntry[]> {
  const path = employeeId
    ? `/employee/attendance/${employeeId}`
    : '/employee/attendance';
  const apiItems = await apiGet<ApiAttendanceRecord[]>(path, {
    headers: authHeaders(token),
  });

  if (!Array.isArray(apiItems)) return [];
  return apiItems.map(mapApiAttendanceRecord);
}

// ==================== Leave management ====================

export async function createLeave(
  params: {
    employeeId?: number | string;
    type: string;
    startDate: string;
    endDate: string;
    reason?: string;
  },
  token?: string,
) {
  const { employeeId, type, startDate, endDate, reason } = params;
  const qp = new URLSearchParams({ type, startDate, endDate });
  if (reason) qp.set('reason', reason);
  if (employeeId) qp.set('employeeId', String(employeeId));
  const path = `/employee/leaves?${qp.toString()}`;
  return apiPost<ApiResponse<UiLeaveRequest>>(path, undefined, {
    headers: authHeaders(token),
  });
}

function mapApiLeaveRequest(api: ApiLeaveRequest): UiLeaveRequest {
  const employeeName =
    api.employee?.name ?? api.employee?.email ?? 'Unknown employee';

  const dates =
    api.startDate === api.endDate
      ? api.startDate
      : `${api.startDate} – ${api.endDate}`;

  return {
    id: api.id,
    employee: employeeName,
    type: String(api.type),
    dates,
    status: api.status.toLowerCase() as UiLeaveRequest['status'],
    reason: api.reason,
    startDate: api.startDate,
    endDate: api.endDate,
    submittedDate: api.createdAt,
  };
}

export async function getLeavesByEmployee(
  employeeId?: number | string,
  token?: string,
): Promise<UiLeaveRequest[]> {
  const path = employeeId
    ? `/employee/leaves/${employeeId}`
    : '/employee/leaves';
  const apiItems = await apiGet<ApiLeaveRequest[]>(path, {
    headers: authHeaders(token),
  });

  if (!Array.isArray(apiItems)) return [];
  return apiItems.map(mapApiLeaveRequest);
}

export async function getAllLeaves(token?: string): Promise<UiLeaveRequest[]> {
  const apiItems = await apiGet<ApiLeaveRequest[]>('/admin/leaves', {
    headers: authHeaders(token),
  });

  if (!Array.isArray(apiItems)) return [];
  return apiItems.map(mapApiLeaveRequest);
}

export async function approveLeave(id: number | string, token?: string) {
  return apiFetch(`/admin/leaves/${id}/approve`, {
    method: 'PATCH',
    headers: authHeaders(token),
  });
}

export async function rejectLeave(id: number | string, token?: string) {
  return apiFetch(`/admin/leaves/${id}/reject`, {
    method: 'PATCH',
    headers: authHeaders(token),
  });
}

// ==================== Inventory ====================

function mapApiInventoryItem(api: ApiInventoryItem): InventoryItem {
  return {
    id: api.id ?? 0,
    item: api.itemName,
    assignedTo: api.assignedTo
      ? api.assignedTo.name ?? api.assignedTo.email ?? null
      : null,
    status:
      (api.status?.toLowerCase() as InventoryItem['status']) ?? 'active',
    condition:
      (api.condition?.toLowerCase() as InventoryItem['condition']) ?? 'good',
    assignedDate: null,
    category: api.category,
    purchaseDate: api.purchaseDate,
  };
}

export async function getInventory(token?: string): Promise<InventoryItem[]> {
  const apiItems = await apiGet<ApiInventoryItem[]>('/employee/inventory', {
    headers: authHeaders(token),
  });
  if (!Array.isArray(apiItems)) return [];
  return apiItems.map(mapApiInventoryItem);
}

export async function createInventory(
  item: Partial<InventoryItem>,
  token?: string,
) {
  return apiPost<ApiResponse<ApiInventoryItem>>(
    '/admin/inventory',
    item,
    { headers: authHeaders(token) },
  );
}

export async function updateInventory(
  id: number | string,
  item: Partial<InventoryItem>,
  token?: string,
) {
  return apiFetch(`/admin/inventory/${id}`, {
    method: 'PUT',
    body: JSON.stringify(item),
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
  });
}

export async function deleteInventory(id: number | string, token?: string) {
  return apiFetch(`/admin/inventory/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

export async function assignInventory(
  itemId: number | string,
  employeeId: number | string,
  token?: string,
) {
  return apiFetch(`/admin/inventory/${itemId}/assign/${employeeId}`, {
    method: 'PATCH',
    headers: authHeaders(token),
  });
}

// ==================== Employees ====================

export async function getEmployees(token?: string) {
  return apiGet<ApiEmployee[]>('/employee/employees', {
    headers: authHeaders(token),
  });
}

export async function createEmployee(
  emp: Partial<Employee>,
  token?: string,
) {
  return apiPost<ApiResponse<ApiEmployee>>('/admin/employees', emp, {
    headers: authHeaders(token),
  });
}

export async function updateEmployee(
  id: number | string,
  emp: Partial<Employee>,
  token?: string,
) {
  return apiFetch(`/admin/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(emp),
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
  });
}

export async function deleteEmployee(id: number | string, token?: string) {
  return apiFetch(`/admin/employees/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

// ==================== Employee profile (signed-in user) ====================

// GET profile (for PersonalInfo page)
export async function getProfile(token?: string) {
  // adjust to your actual backend; using /employee/profile here
  return apiGet<ApiUserEntity>('/employee/profile', {
    headers: authHeaders(token),
  });
}

// Swipe-in stub endpoint
export async function swipeIn(token?: string) {
  return apiPost<string>(
    '/employee/attendance/swipe-in',
    undefined,
    { headers: authHeaders(token) },
  );
}

// Admin stub
export async function adminCreateEmployeeStub(
  body: { name?: string } | undefined,
  token?: string,
) {
  return apiPost<string>('/admin/employee', body, {
    headers: authHeaders(token),
  });
}

// Health (public)
export async function health() {
  return apiGet<string>('/health');
}

// Profile: update, avatar, password, 2FA, export

export async function updateProfile(
  payload: Partial<ApiUserEntity> | Record<string, unknown>,
  token?: string,
) {
  // Prevent accidental employeeId changes (backend also rejects it)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
//   if ((payload as any)?.employeeId) {
//     throw { status: 400, message: 'employeeId may not be modified' } as const;
//   }
  return apiFetch<ApiUserEntity>('/employee/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
  });
}

export async function uploadAvatar(file: File, token?: string) {
  const form = new FormData();
  form.append('avatar', file);

  const isBrowser = typeof window !== 'undefined';
  const url = isBrowser
    ? '/api/proxy/employee/profile/avatar'
    : new URL('/employee/profile/avatar', process.env.API_BASE || '').toString();

  const headers = new Headers();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(url, {
    method: 'POST',
    body: form,
    headers,
    credentials: 'include',
  });
  if (!res.ok) {
    let msg = await res.text().catch(() => 'Upload failed');
    try {
      const j = JSON.parse(msg);
      msg = j?.message ?? j?.error ?? msg;
    } catch {
      // ignore
    }
    throw { status: res.status, message: String(msg) } as const;
  }
  return res.json() as Promise<{ photoUrl: string }>;
}

export async function deleteAvatar(token?: string) {
  return apiFetch('/employee/profile/avatar', {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
  token?: string,
) {
  return apiPost('/employee/change-password', { currentPassword, newPassword }, {
    headers: authHeaders(token),
  });
}

export async function get2FASetup(token?: string) {
  return apiGet<{ secret: string; otpauthUrl: string }>(
    '/employee/2fa/setup',
    { headers: authHeaders(token) },
  );
}

export async function enable2FA(code: string, token?: string) {
  return apiPost<{ enabled: boolean }>(
    '/employee/2fa/enable',
    { code },
    { headers: authHeaders(token) },
  );
}

export async function disable2FA(code: string | undefined, token?: string) {
  return apiPost<{ enabled: boolean }>(
    '/employee/2fa/disable',
    code ? { code } : undefined,
    { headers: authHeaders(token) },
  );
}

export async function exportMyData(
  format: 'json' | 'zip' = 'json',
  token?: string,
) {
  const qp = new URLSearchParams({ format });
  return apiGet<unknown>(`/employee/export?${qp.toString()}`, {
    headers: authHeaders(token),
  });
}

// ==================== Auth & system ====================

export async function login(email: string, password: string) {
  return apiPost<{ token: string; name: string; role: string }>(
    '/auth/login',
    { email, password },
  );
}

export async function me(token?: string) {
  return apiGet<{ authenticated: boolean; name?: string; role?: string }>(
    '/auth/me',
    { headers: authHeaders(token) },
  );
}

export async function systemStatus(token?: string) {
  return apiGet<string>('/system/status', {
    headers: authHeaders(token),
  });
}

// ✅ IMPORTANT: expose profile/auth helpers on the default hrApi object
const hrApi = {
  // attendance
  clockIn,
  clockOut,
  getAttendance,
  // leaves
  createLeave,
  getLeavesByEmployee,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  // inventory
  getInventory,
  createInventory,
  updateInventory,
  deleteInventory,
  assignInventory,
  // employees
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  // profile & auth
  getProfile,
  updateProfile,
  uploadAvatar,
  deleteAvatar,
  changePassword,
  get2FASetup,
  enable2FA,
  disable2FA,
  exportMyData,
  swipeIn,
  adminCreateEmployeeStub,
  health,
  login,
  me,
  systemStatus,
};

export default hrApi;
