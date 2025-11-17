// inside Dashboard.tsx
import { RoleGuard } from '@/components/auth/RoleGuard';
import type { Role } from '@/utils/mockData';

// assume you pass userRole into Dashboard (or use context)
export function Dashboard({ userRole }: { userRole: Role | null }) {
  return (
    <div className="space-y-6">
      {/* visible to everyone */}
      <section>My KPIs / summary</section>

      {/* only visible to MANAGER + SYSTEM_ENGINEER */}
      <RoleGuard
        userRole={userRole}
        allowed={['MANAGER', 'SYSTEM_ENGINEER']}
        fallback={null}
      >
        <section>Team Overview / All Employees KPIs</section>
      </RoleGuard>
    </div>
  );
}