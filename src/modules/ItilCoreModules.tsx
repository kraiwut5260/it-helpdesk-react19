import { useState } from 'react';
import { BookMarked, Clock, GitBranch, Plus, SearchCheck, ThumbsUp, Users } from 'lucide-react';
import { useHelpDesk } from '../context/HelpDeskContext';
import { PriorityBadge } from '../components/Badges';

export function ProblemModule() {
  const { db, setDb } = useHelpDesk();
  const [title, setTitle] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [workaround, setWorkaround] = useState('');

  const addProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setDb((prev) => ({
      ...prev,
      problems: [
        {
          problem_id: `PRB-${Date.now()}`,
          problem_no: `PRB-2026-00${prev.problems.length + 1}`,
          title,
          description: title,
          linked_incident_nos: prev.incidents.slice(0, 1).map((i) => i.incident_no),
          root_cause: rootCause || 'อยู่ระหว่างวิเคราะห์ Root Cause',
          workaround: workaround || '-',
          known_error: Boolean(rootCause),
          status: rootCause ? 'Known Error' : 'Investigating',
          owner_team: 'System Administrator',
          created_date: new Date().toISOString().slice(0, 10),
        },
        ...prev.problems,
      ],
    }));
    setTitle('');
    setRootCause('');
    setWorkaround('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Problem Management (วิเคราะห์ปัญหาที่เกิดซ้ำ & Root Cause)</h1>
          <p className="page-subtitle">เชื่อมโยง Incident ที่เกิดซ้ำเพื่อหา Root Cause, Workaround และ Known Error</p>
        </div>
      </div>

      <form onSubmit={addProblem} className="card" style={{ marginBottom: 18 }}>
        <div className="card-header"><span className="card-title"><SearchCheck size={15} /> Problem Registration</span></div>
        <div className="card-body form-grid">
          <input className="form-control" placeholder="หัวข้อปัญหาที่เกิดซ้ำ *" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input className="form-control" placeholder="Root Cause (สาเหตุรากเหง้า)" value={rootCause} onChange={(e) => setRootCause(e.target.value)} />
          <input className="form-control" placeholder="Workaround (วิธีแก้ชั่วคราว)" value={workaround} onChange={(e) => setWorkaround(e.target.value)} />
          <button type="submit" className="btn btn-primary"><Plus size={15} /> บันทึก Problem</button>
        </div>
      </form>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>เลขที่</th><th>หัวข้อปัญหา</th><th>Incidents ที่เชื่อมโยง</th><th>Root Cause</th><th>Workaround</th><th>สถานะ</th></tr>
            </thead>
            <tbody>
              {db.problems.map((p) => (
                <tr key={p.problem_id}>
                  <td><strong>{p.problem_no}</strong></td>
                  <td>{p.title}</td>
                  <td>{p.linked_incident_nos.map((n) => <span key={n} className="badge badge-blue" style={{ marginRight: 4 }}>{n}</span>)}</td>
                  <td>{p.root_cause}</td>
                  <td>{p.workaround}</td>
                  <td><span className={`badge ${p.known_error ? 'badge-amber' : 'badge-purple'}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ChangeModule() {
  const { db, setDb, currentUser } = useHelpDesk();
  const [title, setTitle] = useState('');
  const [system, setSystem] = useState('SYS-ERP-PROD');
  const [risk, setRisk] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const addChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setDb((prev) => ({
      ...prev,
      changes: [
        {
          change_id: `CHG-${Date.now()}`,
          change_no: `CHG-2026-00${prev.changes.length + 1}`,
          title,
          change_type: 'Normal',
          risk_level: risk,
          system_affected: system,
          planned_start: '2026-11-30 22:00',
          planned_end: '2026-12-01 01:00',
          rollback_plan: 'Restore Snapshot',
          status: 'Pending CAB',
          requester: currentUser.id,
        },
        ...prev.changes,
      ],
    }));
    setTitle('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Change Management (ควบคุมการเปลี่ยนแปลงระบบ)</h1>
          <p className="page-subtitle">จัดการ Request for Change (RFC), ประเมินความเสี่ยง, Rollback Plan และอนุมัติ CAB</p>
        </div>
      </div>

      <form onSubmit={addChange} className="card" style={{ marginBottom: 18 }}>
        <div className="card-header"><span className="card-title"><GitBranch size={15} /> สร้าง RFC ใหม่</span></div>
        <div className="card-body form-grid">
          <input className="form-control" placeholder="หัวข้อการเปลี่ยนแปลง *" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input className="form-control" placeholder="ระบบที่เกี่ยวข้อง" value={system} onChange={(e) => setSystem(e.target.value)} />
          <select className="form-control" value={risk} onChange={(e) => setRisk(e.target.value as 'Low' | 'Medium' | 'High')}>
            <option value="Low">Risk: Low</option><option value="Medium">Risk: Medium</option><option value="High">Risk: High</option>
          </select>
          <button type="submit" className="btn btn-primary"><Plus size={15} /> สร้าง RFC</button>
        </div>
      </form>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>เลขที่ RFC</th><th>หัวข้อ</th><th>ประเภท</th><th>ความเสี่ยง</th><th>ระบบ</th><th>ช่วงเวลา</th><th>สถานะ</th><th>อนุมัติ CAB</th></tr>
            </thead>
            <tbody>
              {db.changes.map((c) => (
                <tr key={c.change_id}>
                  <td><strong>{c.change_no}</strong></td>
                  <td>{c.title}</td>
                  <td>{c.change_type}</td>
                  <td><PriorityBadge priority={c.risk_level} /></td>
                  <td>{c.system_affected}</td>
                  <td className="kpi-sub">{c.planned_start} - {c.planned_end}</td>
                  <td><span className="badge badge-blue">{c.status}</span></td>
                  <td>
                    {c.status === 'Pending CAB' && (
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() =>
                          setDb((prev) => ({
                            ...prev,
                            changes: prev.changes.map((x) => (x.change_id === c.change_id ? { ...x, status: 'Approved' } : x)),
                          }))
                        }
                      >
                        Approve CAB
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SlaModule() {
  const { db, setDb } = useHelpDesk();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">SLA Management (กำหนดและติดตาม SLA)</h1>
          <p className="page-subtitle">แยกเวลาตอบรับ (Response Time) ออกจากเวลาแก้ไขเสร็จ (Resolution Time) ตาม Priority และวันทำการ</p>
        </div>
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title"><Clock size={15} /> นโยบาย SLA มาตรฐาน</span></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>รหัส SLA</th><th>ชื่อนโยบาย</th><th>Priority</th><th>Response Time</th><th>Resolution Time</th><th>ปฏิทินวันทำการ</th></tr>
            </thead>
            <tbody>
              {db.slas.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.id}</strong></td>
                  <td>{s.name}</td>
                  <td><PriorityBadge priority={s.priority} /></td>
                  <td>{s.response_minutes} นาที</td>
                  <td>{s.resolution_minutes >= 60 ? `${s.resolution_minutes / 60} ชั่วโมง` : `${s.resolution_minutes} นาที`}</td>
                  <td>
                    <button
                      className={`badge ${s.business_hours_only ? 'badge-blue' : 'badge-purple'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() =>
                        setDb((prev) => ({
                          ...prev,
                          slas: prev.slas.map((x) =>
                            x.id === s.id ? { ...x, business_hours_only: !x.business_hours_only } : x
                          ),
                        }))
                      }
                    >
                      {s.business_hours_only ? 'Business Hours (8x5)' : '24x7'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AssignmentModule() {
  const { db, updateIncident, updateServiceRequest } = useHelpDesk();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ticket Assignment (มอบหมายงานเจ้าหน้าที่)</h1>
          <p className="page-subtitle">บริหารจัดการคิวงาน Incident และ Service Request ให้ทีมและเจ้าหน้าที่ที่เหมาะสม</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><span className="card-title"><Users size={15} /> มอบหมาย Incidents</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>เลขที่</th><th>หัวข้อ</th><th>ทีม</th><th>เจ้าหน้าที่</th></tr></thead>
              <tbody>
                {db.incidents.map((inc) => (
                  <tr key={inc.incident_id}>
                    <td><strong>{inc.incident_no}</strong></td>
                    <td>{inc.subject}</td>
                    <td>
                      <select
                        className="form-control"
                        value={inc.assign_group_id}
                        onChange={(e) => updateIncident(inc.incident_id, { assign_group_id: e.target.value })}
                      >
                        {db.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                    </td>
                    <td>
                      <select
                        className="form-control"
                        value={inc.assign_user_id}
                        onChange={(e) => updateIncident(inc.incident_id, { assign_user_id: e.target.value, status: 'Assigned' })}
                      >
                        <option value="">-- เลือก --</option>
                        {db.users.filter((u) => u.role !== 'Employee').map((u) => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title"><Users size={15} /> มอบหมาย Service Requests</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>เลขที่</th><th>หัวข้อ</th><th>ทีม</th><th>เจ้าหน้าที่</th></tr></thead>
              <tbody>
                {db.serviceRequests.map((sr) => (
                  <tr key={sr.request_id}>
                    <td><strong>{sr.request_no}</strong></td>
                    <td>{sr.subject}</td>
                    <td>
                      <select
                        className="form-control"
                        value={sr.assigned_team || ''}
                        onChange={(e) => updateServiceRequest(sr.request_id, { assigned_team: e.target.value, status: 'Assigned' })}
                      >
                        <option value="">-- เลือกทีม --</option>
                        {db.teams.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
                      </select>
                    </td>
                    <td>
                      <select
                        className="form-control"
                        value={sr.assigned_user || ''}
                        onChange={(e) => updateServiceRequest(sr.request_id, { assigned_user: e.target.value })}
                      >
                        <option value="">-- เลือก --</option>
                        {db.users.filter((u) => u.role !== 'Employee').map((u) => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export function KnowledgeBaseModule({ globalSearch }: { globalSearch: string }) {
  const { db, setDb, currentUser } = useHelpDesk();
  const [title, setTitle] = useState('');
  const [steps, setSteps] = useState('');

  const filtered = db.knowledgeBase.filter((k) => {
    if (!globalSearch.trim()) return true;
    const q = globalSearch.toLowerCase();
    return k.title.toLowerCase().includes(q) || k.symptoms.toLowerCase().includes(q) || k.resolution_steps.toLowerCase().includes(q);
  });

  const addArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setDb((prev) => ({
      ...prev,
      knowledgeBase: [
        {
          kb_id: `KB-${Date.now()}`,
          kb_no: `KB-000${prev.knowledgeBase.length + 1}`,
          title,
          category: 'General IT',
          symptoms: title,
          resolution_steps: steps || 'ตรวจสอบ Log และดำเนินการแก้ไขตามคู่มือ',
          author: currentUser.name,
          views: 1,
          helpful_count: 0,
          updated_at: new Date().toISOString().slice(0, 10),
        },
        ...prev.knowledgeBase,
      ],
    }));
    setTitle('');
    setSteps('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Knowledge Base (ฐานความรู้และวิธีแก้ไข)</h1>
          <p className="page-subtitle">คลังบทความวิธีแก้ปัญหา (Self-Service & IT Support Reference)</p>
        </div>
      </div>

      <form onSubmit={addArticle} className="card" style={{ marginBottom: 18 }}>
        <div className="card-header"><span className="card-title"><BookMarked size={15} /> เพิ่มบทความ Knowledge Base</span></div>
        <div className="card-body form-grid">
          <input className="form-control" placeholder="หัวข้อบทความ *" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input className="form-control" placeholder="ขั้นตอนการแก้ไข (Resolution Steps)" value={steps} onChange={(e) => setSteps(e.target.value)} />
          <button type="submit" className="btn btn-primary"><Plus size={15} /> เผยแพร่บทความ</button>
        </div>
      </form>

      <div className="grid-2">
        {filtered.map((kb) => (
          <div key={kb.kb_id} className="card">
            <div className="card-header">
              <span className="badge badge-blue">{kb.kb_no} · {kb.category}</span>
              <span className="kpi-sub">Views: {kb.views} · โดย {kb.author}</span>
            </div>
            <div className="card-body">
              <h3 style={{ fontSize: 15, marginBottom: 6 }}>{kb.title}</h3>
              <div className="kpi-sub" style={{ marginBottom: 8 }}><strong>อาการ:</strong> {kb.symptoms}</div>
              <pre style={{ whiteSpace: 'pre-wrap', background: 'var(--surface-alt)', padding: 10, borderRadius: 6, fontSize: 12 }}>
                {kb.resolution_steps}
              </pre>
              <button
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 10 }}
                onClick={() =>
                  setDb((prev) => ({
                    ...prev,
                    knowledgeBase: prev.knowledgeBase.map((x) =>
                      x.kb_id === kb.kb_id ? { ...x, helpful_count: x.helpful_count + 1 } : x
                    ),
                  }))
                }
              >
                <ThumbsUp size={13} /> มีประโยชน์ ({kb.helpful_count})
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
