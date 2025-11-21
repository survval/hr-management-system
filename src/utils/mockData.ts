// src/utils/mockData.ts
import {
  Home,
  Clock,
  User,
  Boxes,
  CalendarRange,
  Shield,
  Activity,
  CalendarDays,
  Users as UsersIcon,
  Wrench,
} from 'lucide-react';

import type { InventoryItem } from './types';
import type { ElementType } from 'react';


export type Role = 'SYSTEM_ENGINEER' | 'MANAGER' | 'EMPLOYEE';

/* =======================
 * Navigation items
 * ======================= */

export const NAVIGATION_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    allowedRoles: ['SYSTEM_ENGINEER', 'MANAGER', 'EMPLOYEE'] as Role[],
  },
  {
    id: 'time-tracking',
    label: 'Time Tracking',
    icon: Clock,
    allowedRoles: ['SYSTEM_ENGINEER', 'MANAGER', 'EMPLOYEE'] as Role[],
  },
  {
    id: 'profile',
    label: 'My Profile',
    icon: User,
    allowedRoles: ['SYSTEM_ENGINEER', 'MANAGER', 'EMPLOYEE'] as Role[],
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: Boxes,
    // employees should NOT see this
    allowedRoles: ['SYSTEM_ENGINEER', 'MANAGER'] as Role[],
  },
  {
    id: 'leave',
    label: 'Leave',
    icon: CalendarRange,
    allowedRoles: ['SYSTEM_ENGINEER', 'MANAGER', 'EMPLOYEE'] as Role[],
  },
  {
    id: 'system',
    label: 'System Monitor',
    icon: Shield,
    // only super admin (system engineer)
    allowedRoles: ['SYSTEM_ENGINEER'] as Role[],
  },
];

/* =======================
 * Inventory mock data
 * ======================= */

export type InventoryStatus =
  | 'active'
  | 'maintenance'
  | 'returned'
  | 'damaged'
  | 'lost';


export const INVENTORY: InventoryItem[] = [
  {
    id: 1,
    item: 'Dell Latitude 5520',
    category: 'Laptop',
    status: 'active',
    condition: 'excellent',
    assignedTo: 'John Doe',
    assignedDate: '2025-01-15',
    purchaseDate: '2024-01-10',
    value: 1200,
  },
  {
    id: 2,
    item: 'HP EliteBook 840',
    category: 'Laptop',
    status: 'maintenance',
    condition: 'fair',
    assignedTo: 'Jane Smith',
    assignedDate: '2024-11-10',
    purchaseDate: '2023-11-05',
    value: 1300,
  },
  {
    id: 3,
    item: 'Logitech MX Master 3',
    category: 'Mouse',
    status: 'active',
    condition: 'good',
    assignedTo: null,
    assignedDate: null,
    purchaseDate: '2024-02-20',
    value: 90,
  },
  {
    id: 4,
    item: 'Dell 27\" Monitor',
    category: 'Monitor',
    status: 'returned',
    condition: 'good',
    assignedTo: null,
    assignedDate: '2024-06-01',
    purchaseDate: '2023-09-15',
    value: 300,
  },
  {
    id: 5,
    item: 'Lenovo ThinkPad T14',
    category: 'Laptop',
    status: 'damaged',
    condition: 'poor',
    assignedTo: 'Mark Johnson',
    assignedDate: '2023-03-12',
    purchaseDate: '2022-10-01',
    value: 1100,
  },
];

/* =======================
 * Employees mock data
 * ======================= */

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  role: Role;
}

export const EMPLOYEES: Employee[] = [
  {
    id: 'EMP001',
    name: 'John Doe',
    email: 'john.doe@example.com',
    department: 'Engineering',
    role: 'EMPLOYEE',
  },
  {
    id: 'EMP002',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    department: 'HR',
    role: 'MANAGER',
  },
  {
    id: 'EMP003',
    name: 'Mark Johnson',
    email: 'mark.johnson@example.com',
    department: 'IT',
    role: 'SYSTEM_ENGINEER',
  },
];

/* =======================
 * Leave requests mock data
 * ======================= */

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  employee: string;
  type: 'vacation' | 'sick' | 'personal' | 'annual';
  dates: string; // "2025-03-01 to 2025-03-05"
  status: LeaveStatus;
  reason?: string;
  createdAt: string;
}

export const LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'LR-001',
    employee: 'John Doe',
    type: 'vacation',
    dates: '2025-03-10 to 2025-03-14',
    status: 'approved',
    reason: 'Family trip',
    createdAt: '2025-02-01',
  },
  {
    id: 'LR-002',
    employee: 'Jane Smith',
    type: 'sick',
    dates: '2025-03-02',
    status: 'pending',
    reason: 'Flu symptoms',
    createdAt: '2025-03-01',
  },
  {
    id: 'LR-003',
    employee: 'Mark Johnson',
    type: 'personal',
    dates: '2025-03-20',
    status: 'rejected',
    reason: 'Short notice',
    createdAt: '2025-03-05',
  },
  {
    id: 'LR-004',
    employee: 'John Doe',
    type: 'annual',
    dates: '2025-04-01 to 2025-04-05',
    status: 'approved',
    createdAt: '2025-02-20',
  },
];

/* =======================
 * Dashboard: recent activities
 * ======================= */

export interface RecentActivity {
  id: string;
  icon: ElementType;
  title: string;
  description: string;
  timeAgo: string;
  type: 'leave' | 'inventory' | 'profile' | 'system';
}

export const RECENT_ACTIVITIES: RecentActivity[] = [
  {
    id: 'ACT-001',
    icon: Activity,
    title: 'Leave request approved',
    description: 'Jane Smith approved John Doe’s annual leave.',
    timeAgo: '2 hours ago',
    type: 'leave',
  },
  {
    id: 'ACT-002',
    icon: UsersIcon,
    title: 'New employee added',
    description: 'Mark Johnson joined the IT department.',
    timeAgo: '5 hours ago',
    type: 'profile',
  },
  {
    id: 'ACT-003',
    icon: Wrench,
    title: 'Laptop moved to maintenance',
    description: 'HP EliteBook 840 assigned to maintenance queue.',
    timeAgo: '1 day ago',
    type: 'inventory',
  },
  {
    id: 'ACT-004',
    icon: Shield,
    title: 'System check completed',
    description: 'System Engineer reviewed system status and logs.',
    timeAgo: '3 days ago',
    type: 'system',
  },
];

/* =======================
 * Dashboard: upcoming events
 * ======================= */

export interface UpcomingEvent {
  id: string;
  title: string;
  date: string; // ISO or "2025-03-15"
  time: string; // "10:00"
  location: string;
  type: 'holiday' | 'training' | 'meeting' | 'other';
}

export const UPCOMING_EVENTS: UpcomingEvent[] = [
  {
    id: 'EVT-001',
    title: 'Team Building Workshop',
    date: '2025-03-15',
    time: '10:00',
    location: 'Berlin HQ - Room A',
    type: 'training',
  },
  {
    id: 'EVT-002',
    title: 'Public Holiday - Easter Monday',
    date: '2025-04-21',
    time: '-',
    location: 'Germany',
    type: 'holiday',
  },
  {
    id: 'EVT-003',
    title: 'Quarterly HR Review',
    date: '2025-05-05',
    time: '14:00',
    location: 'Zoom',
    type: 'meeting',
  },
];

/* =======================
 * Dropdown helpers for forms
 * ======================= */

export const DEPARTMENTS: string[] = [
  'Engineering',
  'HR',
  'IT',
  'Finance',
  'Operations',
  'Sales',
];

export const ASSET_CONDITIONS: string[] = [
  'excellent',
  'good',
  'fair',
  'poor',
];