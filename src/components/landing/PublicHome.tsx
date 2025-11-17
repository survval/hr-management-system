'use client';

import { useRouter } from 'next/navigation';
import { Button, Card } from '@/components/ui';
import {
  Users,
  Clock,
  Calendar,
  Boxes,
  Shield,
  BarChart3,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

export const PublicHome = () => {
  const router = useRouter();
  const goToLogin = () => router.push('/login');

  return (
    <div className="space-y-16">
      {/* HERO */}
      <section className="grid gap-12 lg:grid-cols-2 items-center">
        <div>
          <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold mb-3">
            Modern HR Platform • Attendance • Leave • Inventory
          </span>

          <h1 className="text-4xl font-extrabold text-gray-900 leading-tight">
            Simplify HR operations for your company.
          </h1>

          <p className="mt-4 text-gray-600 text-lg">
            A unified HR workspace for employee profiles, time tracking, leave management
            and IT asset inventory — designed for employees, managers and system engineers.
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <Button onClick={goToLogin}>Get started — Login</Button>
            <button
              onClick={goToLogin}
              className="text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              Request a demo →
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-700">
            <div>
              <p className="font-semibold text-gray-900">Employees</p>
              <p>Self-service profile, swipe in/out and leave requests.</p>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Managers</p>
              <p>Team attendance, approvals and asset assignments.</p>
            </div>
            <div>
              <p className="font-semibold text-gray-900">System engineers</p>
              <p>System monitoring and full admin access.</p>
            </div>
          </div>
        </div>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            What you can do after login
          </h2>
          <div className="mt-4 space-y-3 text-gray-700 text-sm">
            <div className="flex gap-3">
              <CheckCircle2 className="text-green-600 w-5 h-5" />
              <div>
                <p className="font-medium">Track attendance & working hours</p>
                <p className="text-gray-500">
                  Employees swipe in/out, managers see real-time overview.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle2 className="text-green-600 w-5 h-5" />
              <div>
                <p className="font-medium">Manage leave & balances</p>
                <p className="text-gray-500">
                  Apply, approve and analyze leave usage in one place.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle2 className="text-green-600 w-5 h-5" />
              <div>
                <p className="font-medium">Control company assets</p>
                <p className="text-gray-500">
                  Assign laptops, monitors and accessories with full history.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Real-time tracking</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Role-based access</span>
            </div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              <span>Responsive UI</span>
            </div>
          </div>
        </Card>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Platform modules</h2>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <div className="flex gap-3 items-center mb-2">
              <Users className="text-blue-600 w-5 h-5" />
              <h3 className="font-semibold text-gray-900">Employee profiles</h3>
            </div>
            <p className="text-sm text-gray-600">
              Centralize personal data, emergency contacts and job information for each employee.
            </p>
          </Card>

          <Card>
            <div className="flex gap-3 items-center mb-2">
              <Clock className="text-indigo-600 w-5 h-5" />
              <h3 className="font-semibold text-gray-900">Time & attendance</h3>
            </div>
            <p className="text-sm text-gray-600">
              Swipe in/out, daily overview and long-term attendance trends.
            </p>
          </Card>

          <Card>
            <div className="flex gap-3 items-center mb-2">
              <Calendar className="text-green-600 w-5 h-5" />
              <h3 className="font-semibold text-gray-900">Leave management</h3>
            </div>
            <p className="text-sm text-gray-600">
              Apply, approve and review leave in a unified calendar view.
            </p>
          </Card>

          <Card>
            <div className="flex gap-3 items-center mb-2">
              <Boxes className="text-orange-600 w-5 h-5" />
              <h3 className="font-semibold text-gray-900">Asset inventory</h3>
            </div>
            <p className="text-sm text-gray-600">
              Track laptops, monitors and IT equipment with condition and assignment history.
            </p>
          </Card>

          <Card>
            <div className="flex gap-3 items-center mb-2">
              <Shield className="text-red-600 w-5 h-5" />
              <h3 className="font-semibold text-gray-900">Role-based access</h3>
            </div>
            <p className="text-sm text-gray-600">
              System Engineer (super admin), Manager (team admin) and Employee (self-service).
            </p>
          </Card>

          <Card>
            <div className="flex gap-3 items-center mb-2">
              <BarChart3 className="text-purple-600 w-5 h-5" />
              <h3 className="font-semibold text-gray-900">Dashboards & insights</h3>
            </div>
            <p className="text-sm text-gray-600">
              Summaries of attendance, leave trends and inventory health.
            </p>
          </Card>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Simple pricing for growing teams</h2>
        <p className="text-sm text-gray-600">
          Start small and scale as your company grows. These are example tiers for now.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <h3 className="font-semibold text-gray-900 mb-1">Starter</h3>
            <p className="text-sm text-gray-600 mb-4">Up to 20 employees.</p>
            <p className="text-2xl font-bold text-gray-900 mb-4">€</p>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Employee profiles</li>
              <li>• Basic attendance tracking</li>
              <li>• Leave requests</li>
            </ul>
          </Card>

          <Card className="p-6 border-blue-500 border-2">
            <h3 className="font-semibold text-gray-900 mb-1">Growth</h3>
            <p className="text-sm text-gray-600 mb-4">Growing teams & SMBs.</p>
            <p className="text-2xl font-bold text-gray-900 mb-4">€€</p>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Everything in Starter</li>
              <li>• Advanced leave policies</li>
              <li>• Inventory management</li>
              <li>• Manager dashboards</li>
            </ul>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-gray-900 mb-1">Enterprise</h3>
            <p className="text-sm text-gray-600 mb-4">Custom requirements.</p>
            <p className="text-2xl font-bold text-gray-900 mb-4">Custom</p>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Custom integrations</li>
              <li>• Dedicated support</li>
              <li>• Advanced security & SSO</li>
            </ul>
          </Card>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Contact & next steps</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6">
            <h3 className="font-semibold text-gray-900 mb-2">Talk to us</h3>
            <p className="text-sm text-gray-600 mb-4">
              Want to see a live demo or connect this platform to your existing tools?
              Login and use the system, or contact us for more details.
            </p>
            <Button onClick={goToLogin}>Login to start</Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-gray-900 mb-2">Typical HR use-cases</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Onboarding new employees with correct asset assignments</li>
              <li>• Tracking daily attendance and remote work</li>
              <li>• Managing leave approvals across teams and locations</li>
              <li>• Having a single source of truth for employee data</li>
            </ul>
          </Card>
        </div>
      </section>
    </div>
  );
};