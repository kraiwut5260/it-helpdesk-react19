import type { IncidentStatus, PriorityCode, ServiceRequestStatus, SeverityCode } from '../types/helpdesk';

export function PriorityBadge({ priority }: { priority: PriorityCode | string }) {
  const cls =
    priority === 'P1' || priority === 'Critical'
      ? 'badge-red'
      : priority === 'P2' || priority === 'High'
      ? 'badge-amber'
      : priority === 'P3' || priority === 'Medium' || priority === 'NORMAL'
      ? 'badge-blue'
      : 'badge-gray';
  return <span className={`badge ${cls}`}>{priority}</span>;
}

export function SeverityBadge({ severity }: { severity: SeverityCode }) {
  const map: Record<SeverityCode, { cls: string; label: string }> = {
    S1: { cls: 'badge-red', label: 'S1 Critical' },
    S2: { cls: 'badge-amber', label: 'S2 High' },
    S3: { cls: 'badge-blue', label: 'S3 Medium' },
    S4: { cls: 'badge-gray', label: 'S4 Low' },
  };
  const info = map[severity];
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}

export function IncidentStatusBadge({ status }: { status: IncidentStatus }) {
  const cls =
    status === 'Resolved' || status === 'Closed'
      ? 'badge-green'
      : status === 'Escalated'
      ? 'badge-red'
      : status === 'In Progress'
      ? 'badge-blue'
      : status === 'Pending'
      ? 'badge-amber'
      : 'badge-purple';
  return <span className={`badge ${cls}`}>{status}</span>;
}

export function SrStatusBadge({ status }: { status: ServiceRequestStatus }) {
  const cls =
    status === 'Completed' || status === 'Approved'
      ? 'badge-green'
      : status === 'Rejected' || status === 'Cancelled'
      ? 'badge-red'
      : status === 'Pending Approval' || status === 'Pending User'
      ? 'badge-amber'
      : status === 'In Progress' || status === 'Assigned'
      ? 'badge-blue'
      : 'badge-gray';
  return <span className={`badge ${cls}`}>{status}</span>;
}
