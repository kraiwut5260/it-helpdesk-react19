import { Activity, AlertCircle, CheckCircle2, ClipboardList, Database, HardDrive, ShieldAlert, Wifi } from 'lucide-react';
import { useHelpDesk } from '../context/HelpDeskContext';
import { IncidentStatusBadge, PriorityBadge, SrStatusBadge } from '../components/Badges';
import type { ModuleId } from '../types/helpdesk';

export function DashboardModule({ onNavigate }: { onNavigate: (m: ModuleId) => void }) {
  const { db } = useHelpDesk();

  const openInc = db.incidents.filter((i) => i.status !== 'Closed' && i.status !== 'Resolved').length;
  const critInc = db.incidents.filter((i) => i.priority === 'P1' || i.severity === 'S1').length;
  const pendingSr = db.serviceRequests.filter((s) => s.approval_status === 'Pending Approval').length;
  const onlineNet = db.networkDevices.filter((n) => n.status === 'Online').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard ภาพรวมงาน IT Help Desk (18 โมดูล)</h1>
          <p className="page-subtitle">
            {db.systemSettings.organization_name} · ฐานข้อมูล JSON แบบ Real-time (React 19)
          </p>
        </div>
        <button className="btn btn-secondary" onClick={() => onNavigate('admin')}>
          <Database size={15} /> จัดการ JSON Database
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('incident')}>
          <div className="kpi-label">Open Incidents <AlertCircle size={15} color="#d97706" /></div>
          <div className="kpi-value">{openInc} / {db.incidents.length}</div>
          <div className="kpi-sub">เหตุขัดข้องที่กำลังดำเนินการ</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('incident')}>
          <div className="kpi-label">Critical (S1/P1) <ShieldAlert size={15} color="#dc2626" /></div>
          <div className="kpi-value" style={{ color: critInc > 0 ? '#dc2626' : '#16a34a' }}>{critInc}</div>
          <div className="kpi-sub">เหตุการณ์รุนแรงระดับวิกฤต</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('service-request')}>
          <div className="kpi-label">Service Requests <ClipboardList size={15} color="#2563eb" /></div>
          <div className="kpi-value">{db.serviceRequests.length}</div>
          <div className="kpi-sub">รออนุมัติ {pendingSr} รายการ</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('asset')}>
          <div className="kpi-label">IT Assets <HardDrive size={15} color="#7c3aed" /></div>
          <div className="kpi-value">{db.assets.length}</div>
          <div className="kpi-sub">อุปกรณ์และครุภัณฑ์ในระบบ</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('network')}>
          <div className="kpi-label">Network Online <Wifi size={15} color="#16a34a" /></div>
          <div className="kpi-value">{onlineNet} / {db.networkDevices.length}</div>
          <div className="kpi-sub">สถานะอุปกรณ์เครือข่าย</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('problem')}>
          <div className="kpi-label">Known Errors <Activity size={15} color="#2563eb" /></div>
          <div className="kpi-value">{db.problems.length}</div>
          <div className="kpi-sub">Problem & Root Cause Analysis</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Incident ล่าสุด</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('incident')}>ดูทั้งหมด</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>เลขที่</th><th>หัวข้อ</th><th>Priority</th><th>สถานะ</th></tr>
              </thead>
              <tbody>
                {db.incidents.slice(0, 5).map((inc) => (
                  <tr key={inc.incident_id}>
                    <td><strong>{inc.incident_no}</strong></td>
                    <td>{inc.subject}</td>
                    <td><PriorityBadge priority={inc.priority} /></td>
                    <td><IncidentStatusBadge status={inc.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Service Request ล่าสุด</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('service-request')}>ดูทั้งหมด</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>เลขที่คำร้อง</th><th>หัวข้อ</th><th>Priority</th><th>สถานะ</th></tr>
              </thead>
              <tbody>
                {db.serviceRequests.slice(0, 5).map((sr) => (
                  <tr key={sr.request_id}>
                    <td><strong>{sr.request_no}</strong></td>
                    <td>{sr.subject}</td>
                    <td><PriorityBadge priority={sr.priority} /></td>
                    <td><SrStatusBadge status={sr.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title"><CheckCircle2 size={16} style={{ verticalAlign: 'middle' }} /> สถาปัตยกรรมระบบ IT Help Desk 18 โมดูลหลัก</span>
        </div>
        <div className="card-body">
          <div className="grid-3">
            {[
              ['1. Dashboard', 'ภาพรวมงาน IT', 'dashboard'],
              ['2. Incident Management', 'แจ้งปัญหา IT & SLA', 'incident'],
              ['3. Service Request', 'คำร้องขอบริการ IT', 'service-request'],
              ['4. Problem Management', 'วิเคราะห์ปัญหาเกิดซ้ำ', 'problem'],
              ['5. Change Management', 'ควบคุมการเปลี่ยนแปลง', 'change'],
              ['6. Service Catalog', 'รายการบริการ SRV001-012', 'service-catalog'],
              ['7. SLA Management', 'กำหนดระยะเวลาแก้ไข', 'sla'],
              ['8. Ticket Assignment', 'มอบหมายงานเจ้าหน้าที่', 'assignment'],
              ['9. Knowledge Base', 'ฐานความรู้และวิธีแก้', 'knowledge-base'],
              ['10. Asset Management', 'จัดการอุปกรณ์ IT', 'asset'],
              ['11. Software Management', 'จัดการ License Software', 'software'],
              ['12. Network Management', 'บริหารเครือข่าย', 'network'],
              ['13. User & Access', 'จัดการบัญชีและสิทธิ์', 'user-access'],
              ['14. Maintenance', 'บำรุงรักษาอุปกรณ์', 'maintenance'],
              ['15. Vendor Management', 'ผู้ให้บริการภายนอก', 'vendor'],
              ['16. Notification', 'แจ้งเตือน Email / LINE', 'notification'],
              ['17. Report & Analytics', 'รายงานและวิเคราะห์', 'reports'],
              ['18. System Admin', 'ตั้งค่าระบบและ JSON DB', 'admin'],
            ].map(([title, desc, id]) => (
              <div
                key={id}
                onClick={() => onNavigate(id as ModuleId)}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '10px 12px',
                  cursor: 'pointer',
                  background: 'var(--surface-alt)',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 13 }}>{title}</div>
                <div className="kpi-sub">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
