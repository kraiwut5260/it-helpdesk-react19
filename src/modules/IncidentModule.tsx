import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Flame, Plus, ShieldAlert, Wrench } from 'lucide-react';
import { calculatePriority, priorityToSlaId, useHelpDesk } from '../context/HelpDeskContext';
import { IncidentStatusBadge, PriorityBadge, SeverityBadge } from '../components/Badges';
import type { ImpactUrgency, Incident, IncidentStatus, SeverityCode } from '../types/helpdesk';

const LIFECYCLE_STEPS: IncidentStatus[] = [
  'New',
  'Logged',
  'Categorized',
  'Prioritized',
  'Assigned',
  'In Progress',
  'Pending',
  'Resolved',
  'Closed',
];

export function IncidentModule({ globalSearch }: { globalSearch: string }) {
  const { db, currentUser, addIncident, updateIncident, addIncidentWorklog } = useHelpDesk();
  const [tab, setTab] = useState<'list' | 'matrix' | 'classification'>('list');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [worklogText, setWorklogText] = useState('');

  const selectedIncident = db.incidents.find((i) => i.incident_id === selectedId) || null;

  // 6.1 Incident Dashboard KPIs
  const kpis = useMemo(() => {
    const total = db.incidents.length;
    const open = db.incidents.filter((i) => i.status !== 'Closed' && i.status !== 'Resolved').length;
    const critical = db.incidents.filter((i) => i.severity === 'S1' || i.priority === 'P1').length;
    const inProgress = db.incidents.filter((i) => i.status === 'In Progress').length;
    const pending = db.incidents.filter((i) => i.status === 'Pending').length;
    const resolvedToday = db.incidents.filter(
      (i) => (i.status === 'Resolved' || i.status === 'Closed') && i.resolved_date.startsWith('2026-11-27')
    ).length;
    const slaBreached = db.incidents.filter((i) => i.sla_breached).length;
    const resolvedWithDowntime = db.incidents.filter((i) => i.downtime_minutes > 0);
    const avgMinutes =
      resolvedWithDowntime.length > 0
        ? Math.round(
            resolvedWithDowntime.reduce((sum, i) => sum + i.downtime_minutes, 0) / resolvedWithDowntime.length
          )
        : 0;
    return { total, open, critical, inProgress, pending, resolvedToday, slaBreached, avgMinutes };
  }, [db.incidents]);

  const filteredIncidents = useMemo(() => {
    return db.incidents.filter((inc) => {
      if (statusFilter !== 'ALL' && inc.status !== statusFilter) return false;
      if (typeFilter !== 'ALL' && inc.incident_type_id !== typeFilter) return false;
      if (globalSearch.trim()) {
        const q = globalSearch.toLowerCase();
        return (
          inc.incident_no.toLowerCase().includes(q) ||
          inc.subject.toLowerCase().includes(q) ||
          inc.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [db.incidents, statusFilter, typeFilter, globalSearch]);

  // Create Incident Form State (Sections A - E)
  const nowStr = new Date().toISOString().slice(0, 16);
  const [form, setForm] = useState({
    incident_date: nowStr,
    reported_date: nowStr,
    incident_type_id: 'INC-HW',
    category_id: 'Workstation',
    sub_category_id: 'Hardware Failure',
    subject: '',
    description: '',
    source_type: 'Web Portal' as Incident['source_type'],
    affected_user_id: currentUser.id,
    affected_department_id: currentUser.department_id,
    affected_location_id: 'LOC-HQ-1',
    affected_user_count: 1,
    service_id: 'Workstation Support',
    asset_id: 'AST-NB-11',
    system_id: 'SYS-CLIENT',
    impact_level: 'Medium' as ImpactUrgency,
    urgency_level: 'Medium' as ImpactUrgency,
    severity: 'S3' as SeverityCode,
    assign_group_id: 'TEAM-SUP',
    assign_user_id: 'EMP004',
    workaround: '',
  });

  const computedPriority = calculatePriority(form.impact_level, form.urgency_level);
  const computedSlaId = priorityToSlaId(computedPriority);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim()) return;
    const sla = db.slas.find((s) => s.id === computedSlaId);
    const respMins = sla?.response_minutes ?? 240;
    const resMins = sla?.resolution_minutes ?? 1440;
    const baseMs = new Date(form.reported_date || Date.now()).getTime();
    const responseDue = new Date(baseMs + respMins * 60000).toISOString().slice(0, 16);
    const resolutionDue = new Date(baseMs + resMins * 60000).toISOString().slice(0, 16);

    addIncident({
      ...form,
      status: form.assign_user_id ? 'Assigned' : 'New',
      priority: computedPriority,
      sla_id: computedSlaId,
      response_due_date: responseDue,
      resolution_due_date: resolutionDue,
      sla_breached: false,
      assign_date: form.assign_user_id ? nowStr : '',
      accept_date: '',
      escalation_level: 0,
      escalation_date: '',
      root_cause: '',
      resolution_code: '',
      resolution_detail: '',
      downtime_minutes: 0,
      resolved_by: '',
      resolved_date: '',
      closed_by: '',
      closed_date: '',
    });
    setShowCreate(false);
    setForm((prev) => ({ ...prev, subject: '', description: '', workaround: '' }));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Incident Management (บริหารจัดการเหตุขัดข้อง)</h1>
          <p className="page-subtitle">
            คืนสภาพการให้บริการ (Service Restoration) ตาม SLA พร้อม Priority Matrix และ Lifecycle 9 ขั้นตอน
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> ลงทะเบียน Incident ใหม่
        </button>
      </div>

      {/* 6.1 Incident Dashboard KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Incidents <Flame size={15} color="#2563eb" /></div>
          <div className="kpi-value">{kpis.total}</div>
          <div className="kpi-sub">Incident ทั้งหมดในระบบ</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Open Incidents <AlertTriangle size={15} color="#d97706" /></div>
          <div className="kpi-value">{kpis.open}</div>
          <div className="kpi-sub">Incident ที่ยังไม่ปิด</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Critical Incidents <ShieldAlert size={15} color="#dc2626" /></div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>{kpis.critical}</div>
          <div className="kpi-sub">เหตุการณ์ระดับ S1 / P1</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">In Progress <Wrench size={15} color="#2563eb" /></div>
          <div className="kpi-value">{kpis.inProgress}</div>
          <div className="kpi-sub">กำลังดำเนินการแก้ไข</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending <Clock size={15} color="#d97706" /></div>
          <div className="kpi-value">{kpis.pending}</div>
          <div className="kpi-sub">รอข้อมูล / รอภายนอก</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Resolved Today <CheckCircle2 size={15} color="#16a34a" /></div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>{kpis.resolvedToday}</div>
          <div className="kpi-sub">แก้ไขสำเร็จวันนี้</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">SLA Breached</div>
          <div className="kpi-value" style={{ color: kpis.slaBreached > 0 ? '#dc2626' : '#16a34a' }}>
            {kpis.slaBreached}
          </div>
          <div className="kpi-sub">เกินกำหนดเวลา SLA</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Resolution Time</div>
          <div className="kpi-value">{kpis.avgMinutes} นาที</div>
          <div className="kpi-sub">เวลาเฉลี่ยในการแก้ไข</div>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'list' ? 'active' : ''}`} onClick={() => setTab('list')}>
          รายการ Incidents ({filteredIncidents.length})
        </button>
        <button className={`tab-btn ${tab === 'classification' ? 'active' : ''}`} onClick={() => setTab('classification')}>
          ประเภท Incident (Classification)
        </button>
        <button className={`tab-btn ${tab === 'matrix' ? 'active' : ''}`} onClick={() => setTab('matrix')}>
          Priority Matrix & Severity
        </button>
      </div>

      {tab === 'list' && (
        <div className="card">
          <div className="card-body">
            <div className="filter-bar">
              <select className="form-control" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="ALL">ทุกสถานะ</option>
                {LIFECYCLE_STEPS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
                <option value="Escalated">Escalated</option>
              </select>
              <select className="form-control" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="ALL">ทุกประเภท Incident</option>
                {db.incidentTypes.map((t) => (
                  <option key={t.id} value={t.id}>{t.code} - {t.name}</option>
                ))}
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>เลขที่ Incident</th>
                    <th>ประเภท</th>
                    <th>หัวข้อเหตุการณ์</th>
                    <th>Severity</th>
                    <th>Priority</th>
                    <th>สถานะ</th>
                    <th>ผู้รับผิดชอบ</th>
                    <th>SLA</th>
                    <th>จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIncidents.map((inc) => {
                    const assignee = db.users.find((u) => u.id === inc.assign_user_id);
                    const team = db.teams.find((t) => t.id === inc.assign_group_id);
                    return (
                      <tr key={inc.incident_id}>
                        <td><strong>{inc.incident_no}</strong><div className="kpi-sub">{inc.source_type}</div></td>
                        <td><span className="badge badge-gray">{inc.incident_type_id}</span></td>
                        <td>
                          <div><strong>{inc.subject}</strong></div>
                          <div className="kpi-sub">ผลกระทบ: {inc.affected_user_count} คน · {inc.system_id}</div>
                        </td>
                        <td><SeverityBadge severity={inc.severity} /></td>
                        <td><PriorityBadge priority={inc.priority} /></td>
                        <td><IncidentStatusBadge status={inc.status} /></td>
                        <td>{assignee ? assignee.name : '-'}<div className="kpi-sub">{team?.name}</div></td>
                        <td>
                          {inc.sla_breached ? (
                            <span className="badge badge-red">Breached</span>
                          ) : (
                            <span className="badge badge-green">On Track</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-secondary btn-sm" onClick={() => setSelectedId(inc.incident_id)}>
                            รายละเอียด / แก้ไข
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'classification' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">ตารางประเภท Incident (Incident Classification)</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Incident Code</th>
                  <th>ประเภท</th>
                  <th>ตัวอย่างเหตุการณ์</th>
                  <th>หมวดหมู่ย่อย (Categories)</th>
                </tr>
              </thead>
              <tbody>
                {db.incidentTypes.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.code}</strong></td>
                    <td>{t.name}</td>
                    <td>{t.example}</td>
                    <td>{t.categories.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'matrix' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header"><span className="card-title">Priority Matrix (Impact × Urgency)</span></div>
            <div className="card-body">
              <table>
                <thead>
                  <tr>
                    <th>Impact \ Urgency</th>
                    <th>High</th>
                    <th>Medium</th>
                    <th>Low</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td><strong>High</strong></td><td><PriorityBadge priority="P1" /> Critical</td><td><PriorityBadge priority="P2" /> High</td><td><PriorityBadge priority="P3" /> Medium</td></tr>
                  <tr><td><strong>Medium</strong></td><td><PriorityBadge priority="P2" /> High</td><td><PriorityBadge priority="P3" /> Medium</td><td><PriorityBadge priority="P4" /> Low</td></tr>
                  <tr><td><strong>Low</strong></td><td><PriorityBadge priority="P3" /> Medium</td><td><PriorityBadge priority="P4" /> Low</td><td><PriorityBadge priority="P4" /> Low</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">ระดับความรุนแรง (Severity)</span></div>
            <div className="card-body">
              <table>
                <thead><tr><th>Severity</th><th>ระดับ</th><th>คำอธิบาย</th></tr></thead>
                <tbody>
                  <tr><td><SeverityBadge severity="S1" /></td><td>Critical</td><td>ระบบหลักหยุดให้บริการทั้งองค์กร</td></tr>
                  <tr><td><SeverityBadge severity="S2" /></td><td>High</td><td>ระบบสำคัญหยุดทำงานหลายแผนก</td></tr>
                  <tr><td><SeverityBadge severity="S3" /></td><td>Medium</td><td>ผู้ใช้งานบางกลุ่มได้รับผลกระทบ</td></tr>
                  <tr><td><SeverityBadge severity="S4" /></td><td>Low</td><td>ปัญหาเล็กน้อย มีวิธีทำงานทดแทน</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Create Incident Modal (Sections A - D) */}
      {showCreate && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>ลงทะเบียน Incident ใหม่ (Incident Registration)</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowCreate(false)}>ปิด</button>
            </div>
            <form onSubmit={handleCreate} className="modal-body">
              <div className="section-box">
                <div className="section-box-title">A. Incident Information</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">ประเภท Incident (INCIDENT_TYPE_ID)</label>
                    <select
                      className="form-control"
                      value={form.incident_type_id}
                      onChange={(e) => setForm({ ...form, incident_type_id: e.target.value })}
                    >
                      {db.incidentTypes.map((t) => (
                        <option key={t.id} value={t.id}>{t.code} - {t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">ช่องทางรับแจ้ง (SOURCE_TYPE)</label>
                    <select
                      className="form-control"
                      value={form.source_type}
                      onChange={(e) => setForm({ ...form, source_type: e.target.value as Incident['source_type'] })}
                    >
                      <option>Web Portal</option><option>Email</option><option>Phone</option><option>LINE</option><option>Monitoring</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">หมวดหมู่ (CATEGORY_ID)</label>
                    <input className="form-control" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">หมวดหมู่ย่อย (SUB_CATEGORY_ID)</label>
                    <input className="form-control" value={form.sub_category_id} onChange={(e) => setForm({ ...form, sub_category_id: e.target.value })} />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">หัวข้อเหตุการณ์ (SUBJECT) *</label>
                    <input required className="form-control" placeholder="ระบุอาการหรือปัญหาที่พบ" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">รายละเอียดเหตุการณ์ (DESCRIPTION)</label>
                    <textarea rows={2} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="section-box">
                <div className="section-box-title">B. Affected Information</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">ผู้ได้รับผลกระทบ (AFFECTED_USER_ID)</label>
                    <select className="form-control" value={form.affected_user_id} onChange={(e) => setForm({ ...form, affected_user_id: e.target.value })}>
                      {db.users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.emp_code})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">แผนก (AFFECTED_DEPARTMENT_ID)</label>
                    <select className="form-control" value={form.affected_department_id} onChange={(e) => setForm({ ...form, affected_department_id: Number(e.target.value) })}>
                      {db.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">สถานที่ (AFFECTED_LOCATION_ID)</label>
                    <select className="form-control" value={form.affected_location_id} onChange={(e) => setForm({ ...form, affected_location_id: e.target.value })}>
                      {db.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">จำนวนผู้ได้รับผลกระทบ</label>
                    <input type="number" min={1} className="form-control" value={form.affected_user_count} onChange={(e) => setForm({ ...form, affected_user_count: Number(e.target.value) })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">ครุภัณฑ์ที่เกี่ยวข้อง (ASSET_ID)</label>
                    <select className="form-control" value={form.asset_id} onChange={(e) => setForm({ ...form, asset_id: e.target.value })}>
                      {db.assets.map((a) => <option key={a.asset_id} value={a.asset_id}>{a.asset_tag} - {a.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">ระบบที่ได้รับผลกระทบ (SYSTEM_ID)</label>
                    <input className="form-control" value={form.system_id} onChange={(e) => setForm({ ...form, system_id: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="section-box">
                <div className="section-box-title">C. Impact & Priority (คำนวณอัตโนมัติจาก Matrix)</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Impact Level</label>
                    <select className="form-control" value={form.impact_level} onChange={(e) => setForm({ ...form, impact_level: e.target.value as ImpactUrgency })}>
                      <option>High</option><option>Medium</option><option>Low</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Urgency Level</label>
                    <select className="form-control" value={form.urgency_level} onChange={(e) => setForm({ ...form, urgency_level: e.target.value as ImpactUrgency })}>
                      <option>High</option><option>Medium</option><option>Low</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Severity</label>
                    <select className="form-control" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value as SeverityCode })}>
                      <option value="S1">S1 Critical</option><option value="S2">S2 High</option><option value="S3">S3 Medium</option><option value="S4">S4 Low</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority & SLA ที่ได้</label>
                    <div style={{ paddingTop: 6, display: 'flex', gap: 8, alignItems: 'center' }}>
                      <PriorityBadge priority={computedPriority} />
                      <span className="kpi-sub">SLA: {computedSlaId}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="section-box">
                <div className="section-box-title">D. Assignment Information</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">ทีมรับผิดชอบ (ASSIGN_GROUP_ID)</label>
                    <select className="form-control" value={form.assign_group_id} onChange={(e) => setForm({ ...form, assign_group_id: e.target.value })}>
                      {db.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">เจ้าหน้าที่ (ASSIGN_USER_ID)</label>
                    <select className="form-control" value={form.assign_user_id} onChange={(e) => setForm({ ...form, assign_user_id: e.target.value })}>
                      <option value="">-- ยังไม่ระบุ --</option>
                      {db.users.filter((u) => u.role === 'IT Support' || u.role === 'Admin' || u.role === 'IT Manager').map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary">บันทึก Incident ลง JSON DB</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Incident Detail & Lifecycle Modal */}
      {selectedIncident && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>{selectedIncident.incident_no} — {selectedIncident.subject}</h3>
                <div className="kpi-sub">
                  แจ้งเมื่อ {selectedIncident.reported_date} · Response Due: {selectedIncident.response_due_date} · Resolution Due: {selectedIncident.resolution_due_date}
                </div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedId(null)}>ปิด</button>
            </div>
            <div className="modal-body">
              <div className="section-box">
                <div className="section-box-title">Incident Lifecycle</div>
                <div className="stepper">
                  {LIFECYCLE_STEPS.map((st, idx) => {
                    const curIdx = LIFECYCLE_STEPS.indexOf(selectedIncident.status);
                    const cls =
                      selectedIncident.status === st ? 'current' : curIdx > idx ? 'done' : '';
                    return (
                      <button
                        key={st}
                        type="button"
                        className={`step-pill ${cls}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => updateIncident(selectedIncident.incident_id, { status: st })}
                      >
                        {idx + 1}. {st}
                      </button>
                    );
                  })}
                  {selectedIncident.status === 'Escalated' && (
                    <span className="step-pill current" style={{ background: '#dc2626', borderColor: '#dc2626' }}>
                      Escalated (Lv.{selectedIncident.escalation_level})
                    </span>
                  )}
                </div>
              </div>

              <div className="grid-2" style={{ marginBottom: 14 }}>
                <div className="section-box" style={{ marginBottom: 0 }}>
                  <div className="section-box-title">รายละเอียด & ผู้ได้รับผลกระทบ</div>
                  <p style={{ marginBottom: 8 }}>{selectedIncident.description}</p>
                  <div className="kpi-sub">Impact: {selectedIncident.impact_level} | Urgency: {selectedIncident.urgency_level}</div>
                  <div className="kpi-sub">Asset: {selectedIncident.asset_id} | System: {selectedIncident.system_id}</div>
                </div>
                <div className="section-box" style={{ marginBottom: 0 }}>
                  <div className="section-box-title">E. Resolution & Escalation</div>
                  <div className="form-group" style={{ marginBottom: 8 }}>
                    <label className="form-label">Root Cause / สาเหตุเบื้องต้น</label>
                    <input
                      className="form-control"
                      value={selectedIncident.root_cause}
                      onChange={(e) => updateIncident(selectedIncident.incident_id, { root_cause: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 8 }}>
                    <label className="form-label">Resolution Detail / วิธีแก้ไข</label>
                    <input
                      className="form-control"
                      value={selectedIncident.resolution_detail}
                      onChange={(e) => updateIncident(selectedIncident.incident_id, { resolution_detail: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() =>
                        updateIncident(selectedIncident.incident_id, {
                          status: 'Escalated',
                          escalation_level: selectedIncident.escalation_level + 1,
                          escalation_date: new Date().toISOString().slice(0, 16),
                        })
                      }
                    >
                      Escalate ทีมระดับสูง
                    </button>
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() =>
                        updateIncident(selectedIncident.incident_id, {
                          status: 'Resolved',
                          resolved_by: currentUser.id,
                          resolved_date: new Date().toISOString().slice(0, 16),
                          downtime_minutes: selectedIncident.downtime_minutes || 20,
                        })
                      }
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        updateIncident(selectedIncident.incident_id, {
                          status: 'Closed',
                          closed_by: currentUser.id,
                          closed_date: new Date().toISOString().slice(0, 16),
                        })
                      }
                    >
                      Close Incident
                    </button>
                  </div>
                </div>
              </div>

              <div className="section-box">
                <div className="section-box-title">Worklog การปฏิบัติงาน</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <input
                    className="form-control"
                    style={{ flex: 1 }}
                    placeholder="บันทึกความคืบหน้า / Worklog..."
                    value={worklogText}
                    onChange={(e) => setWorklogText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      if (!worklogText.trim()) return;
                      addIncidentWorklog(selectedIncident.incident_id, worklogText);
                      setWorklogText('');
                    }}
                  >
                    เพิ่ม Worklog
                  </button>
                </div>
                {selectedIncident.worklogs.length === 0 ? (
                  <div className="kpi-sub">ยังไม่มีบันทึก Worklog</div>
                ) : (
                  selectedIncident.worklogs.map((w) => (
                    <div key={w.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                      <strong>{w.author_name}</strong> <span className="kpi-sub">({w.timestamp})</span>
                      <div>{w.note}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
