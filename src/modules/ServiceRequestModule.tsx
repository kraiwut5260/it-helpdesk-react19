import { useMemo, useState } from 'react';
import { Check, ClipboardList, Plus, Star, UserCheck, X } from 'lucide-react';
import { useHelpDesk } from '../context/HelpDeskContext';
import { PriorityBadge, SrStatusBadge } from '../components/Badges';
import type { ServiceRequest, ServiceRequestStatus } from '../types/helpdesk';

const SR_TRACKING_STEPS: ServiceRequestStatus[] = [
  'Draft',
  'Submitted',
  'Pending Approval',
  'Approved',
  'Assigned',
  'In Progress',
  'Pending User',
  'Completed',
];

const REQUEST_TYPES: ServiceRequest['request_type'][] = [
  'Hardware Request',
  'Software Request',
  'Account Request',
  'Access Permission',
  'Network Request',
  'Email Request',
  'IT Consultation',
  'Other Request',
];

const FULFILLMENT_TEAMS = [
  'IT Support',
  'Network Team',
  'System Administrator',
  'Database Administrator',
  'Application Support',
  'Security Team',
];

export function ServiceRequestModule({ globalSearch }: { globalSearch: string }) {
  const { db, currentUser, addServiceRequest, updateServiceRequest, addSrWorklog, pushNotification } = useHelpDesk();
  const [tab, setTab] = useState<'requests' | 'approvals' | 'fulfillment' | 'reports'>('requests');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [worklogForm, setWorklogForm] = useState({ start_time: '09:00', end_time: '09:30', note: '', outcome: 'Completed' });
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  const selectedSr = db.serviceRequests.find((s) => s.request_id === selectedId) || null;

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    service_id: 3,
    request_type: 'Access Permission' as ServiceRequest['request_type'],
    subject: '',
    description: '',
    priority: 'Medium' as ServiceRequest['priority'],
    required_date: '2026-11-30',
    attachment_name: 'approval.pdf',
  });

  const filteredRequests = useMemo(() => {
    return db.serviceRequests.filter((sr) => {
      if (!globalSearch.trim()) return true;
      const q = globalSearch.toLowerCase();
      return (
        sr.request_no.toLowerCase().includes(q) ||
        sr.subject.toLowerCase().includes(q) ||
        sr.request_type.toLowerCase().includes(q)
      );
    });
  }, [db.serviceRequests, globalSearch]);

  const pendingApprovals = db.serviceRequests.filter((s) => s.approval_status === 'Pending Approval');

  const handleSubmitRequest = (e: React.FormEvent, asDraft = false) => {
    e.preventDefault();
    if (!form.subject.trim()) return;
    const cat = db.serviceCatalog.find((c) => c.service_id === form.service_id);
    const needsApproval = cat?.approval_required ?? true;
    const status: ServiceRequestStatus = asDraft
      ? 'Draft'
      : needsApproval
      ? 'Pending Approval'
      : 'Approved';

    addServiceRequest({
      request_date: today,
      request_by: currentUser.id,
      department_id: currentUser.department_id,
      service_id: form.service_id,
      request_type: form.request_type,
      subject: form.subject,
      description: form.description,
      priority: form.priority,
      required_date: form.required_date,
      attachments: form.attachment_name ? [{ file_name: form.attachment_name, file_path: `/uploads/${form.attachment_name}` }] : [],
      status,
      approval_status: needsApproval ? 'Pending Approval' : 'Approved',
      dept_manager_approved: !needsApproval,
      it_manager_approved: !needsApproval,
      assignment_status: 'Unassigned',
      sla_response_due: `${today} 19:30`,
      sla_resolution_due: `${form.required_date} 17:30`,
    });
    setShowCreate(false);
    setForm((p) => ({ ...p, subject: '', description: '' }));
  };

  const jsonPreview = {
    request_no: 'SR-2026-XXXXXX',
    request_date: today,
    request_by: currentUser.id,
    department_id: currentUser.department_id,
    service_id: form.service_id,
    subject: form.subject || 'ขอสิทธิ์เข้าใช้งานระบบ ERP',
    description: form.description || 'ต้องการสิทธิ์เข้าใช้งานระบบ ERP',
    priority: form.priority,
    required_date: form.required_date,
    attachments: form.attachment_name
      ? [{ file_name: form.attachment_name, file_path: `/uploads/${form.attachment_name}` }]
      : [],
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Request Management (คำร้องขอบริการ IT)</h1>
          <p className="page-subtitle">
            ครอบคลุม 12 ส่วนหลัก: Service Catalog, Submission, Approval, Assignment, Fulfillment, SLA, Tracking & Feedback
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> ยื่นคำร้องขอบริการ (New SR)
        </button>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'requests' ? 'active' : ''}`} onClick={() => setTab('requests')}>
          รายการคำร้องทั้งหมด ({filteredRequests.length})
        </button>
        <button className={`tab-btn ${tab === 'approvals' ? 'active' : ''}`} onClick={() => setTab('approvals')}>
          รออนุมัติ ({pendingApprovals.length})
        </button>
        <button className={`tab-btn ${tab === 'fulfillment' ? 'active' : ''}`} onClick={() => setTab('fulfillment')}>
          ดำเนินการ & Assignment
        </button>
        <button className={`tab-btn ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>
          Request Reporting
        </button>
      </div>

      {tab === 'requests' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>เลขที่คำร้อง</th>
                  <th>บริการ (Catalog)</th>
                  <th>หัวข้อคำร้อง</th>
                  <th>ประเภท</th>
                  <th>Priority</th>
                  <th>สถานะการอนุมัติ</th>
                  <th>สถานะคำร้อง</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((sr) => {
                  const svc = db.serviceCatalog.find((c) => c.service_id === sr.service_id);
                  const requester = db.users.find((u) => u.id === sr.request_by);
                  return (
                    <tr key={sr.request_id}>
                      <td>
                        <strong>{sr.request_no}</strong>
                        <div className="kpi-sub">{sr.request_date} · {requester?.name}</div>
                      </td>
                      <td>
                        <span className="badge badge-blue">{svc?.service_code}</span>
                        <div className="kpi-sub">{svc?.service_name}</div>
                      </td>
                      <td><strong>{sr.subject}</strong><div className="kpi-sub">ต้องการใช้: {sr.required_date}</div></td>
                      <td>{sr.request_type}</td>
                      <td><PriorityBadge priority={sr.priority} /></td>
                      <td>
                        <span className={`badge ${sr.approval_status === 'Approved' ? 'badge-green' : sr.approval_status === 'Rejected' ? 'badge-red' : 'badge-amber'}`}>
                          {sr.approval_status}
                        </span>
                      </td>
                      <td><SrStatusBadge status={sr.status} /></td>
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => setSelectedId(sr.request_id)}>
                          ติดตาม / ดำเนินการ
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'approvals' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">คิวอนุมัติคำร้อง (Department Manager / IT Manager)</span>
            <span className="kpi-sub">บทบาทปัจจุบัน: {currentUser.name} ({currentUser.role})</span>
          </div>
          <div className="card-body">
            {pendingApprovals.length === 0 ? (
              <p className="kpi-sub">ไม่มีคำร้องที่รออนุมัติในขณะนี้</p>
            ) : (
              pendingApprovals.map((sr) => (
                <div key={sr.request_id} className="section-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div>
                    <strong>{sr.request_no} — {sr.subject}</strong>
                    <div className="kpi-sub">{sr.description} | Priority: {sr.priority} | แนบไฟล์: {sr.attachments.map((a) => a.file_name).join(', ') || 'ไม่มี'}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => {
                        updateServiceRequest(sr.request_id, {
                          approval_status: 'Approved',
                          status: 'Approved',
                          dept_manager_approved: true,
                          it_manager_approved: true,
                          approval_remark: `อนุมัติโดย ${currentUser.name}`,
                        });
                        pushNotification('Email', sr.request_by, `[Approved] ${sr.request_no}`, 'คำร้องของคุณได้รับการอนุมัติแล้ว');
                      }}
                    >
                      <Check size={14} /> อนุมัติ (Approve)
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        updateServiceRequest(sr.request_id, {
                          approval_status: 'Rejected',
                          status: 'Rejected',
                          approval_remark: `ปฏิเสธโดย ${currentUser.name}`,
                        });
                      }}
                    >
                      <X size={14} /> ไม่อนุมัติ (Reject)
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'fulfillment' && (
        <div className="card">
          <div className="card-header"><span className="card-title">Request Assignment & Fulfillment Queue</span></div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>เลขที่คำร้อง</th>
                  <th>หัวข้อ</th>
                  <th>ทีมที่รับผิดชอบ</th>
                  <th>ผู้ดำเนินการ</th>
                  <th>Worklogs</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {db.serviceRequests.map((sr) => (
                  <tr key={sr.request_id}>
                    <td><strong>{sr.request_no}</strong></td>
                    <td>{sr.subject}</td>
                    <td>{sr.assigned_team || '-'}</td>
                    <td>{db.users.find((u) => u.id === sr.assigned_user)?.name || '-'}</td>
                    <td>{sr.fulfillment_worklogs.length} รายการ</td>
                    <td><SrStatusBadge status={sr.status} /></td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => setSelectedId(sr.request_id)}>
                        เปิด Fulfillment
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header"><span className="card-title">สรุปคำร้องตามสถานะ (Request Reporting)</span></div>
            <div className="card-body">
              {SR_TRACKING_STEPS.map((st) => {
                const count = db.serviceRequests.filter((s) => s.status === st).length;
                return (
                  <div key={st} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <span>{st}</span>
                    <strong>{count} รายการ</strong>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">ผลประเมินความพึงพอใจ (Request Feedback)</span></div>
            <div className="card-body">
              {db.serviceRequests.filter((s) => s.feedback_rating).map((s) => (
                <div key={s.request_id} className="section-box">
                  <strong>{s.request_no}</strong> — {s.subject}
                  <div style={{ color: '#d97706', marginTop: 4 }}>
                    {'★'.repeat(s.feedback_rating || 0)} ({s.feedback_rating}/5)
                  </div>
                  <div className="kpi-sub">"{s.feedback_comment}"</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create SR Modal */}
      {showCreate && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>ยื่นคำร้องขอบริการ (Request Submission)</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowCreate(false)}>ปิด</button>
            </div>
            <form onSubmit={(e) => handleSubmitRequest(e, false)} className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">บริการจาก Service Catalog</label>
                  <select
                    className="form-control"
                    value={form.service_id}
                    onChange={(e) => setForm({ ...form, service_id: Number(e.target.value) })}
                  >
                    {db.serviceCatalog.filter((c) => c.active_status).map((c) => (
                      <option key={c.service_id} value={c.service_id}>
                        {c.service_code} - {c.service_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">ประเภทคำร้อง (Request Classification)</label>
                  <select
                    className="form-control"
                    value={form.request_type}
                    onChange={(e) => setForm({ ...form, request_type: e.target.value as ServiceRequest['request_type'] })}
                  >
                    {REQUEST_TYPES.map((rt) => <option key={rt}>{rt}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">ความสำคัญ (Priority)</label>
                  <select
                    className="form-control"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as ServiceRequest['priority'] })}
                  >
                    <option value="Critical">Critical (15 นาที / 2 ชม.)</option>
                    <option value="High">High (30 นาที / 4 ชม.)</option>
                    <option value="Medium">Medium (4 ชม. / 1 วัน)</option>
                    <option value="Low">Low (8 ชม. / 3 วัน)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">วันที่ต้องการใช้บริการ (REQUIRED_DATE)</label>
                  <input type="date" className="form-control" value={form.required_date} onChange={(e) => setForm({ ...form, required_date: e.target.value })} />
                </div>
                <div className="form-group full">
                  <label className="form-label">หัวข้อคำร้อง (SUBJECT) *</label>
                  <input required className="form-control" placeholder="เช่น ขอสิทธิ์เข้าใช้งานระบบ ERP" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                </div>
                <div className="form-group full">
                  <label className="form-label">รายละเอียด (DESCRIPTION)</label>
                  <textarea rows={2} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-group full">
                  <label className="form-label">เอกสารแนบ (ATTACHMENT)</label>
                  <input className="form-control" value={form.attachment_name} onChange={(e) => setForm({ ...form, attachment_name: e.target.value })} />
                </div>
              </div>

              <div className="section-box" style={{ marginTop: 14 }}>
                <div className="section-box-title"><ClipboardList size={15} /> ตัวอย่าง JSON Request Payload</div>
                <pre className="code-block">{JSON.stringify(jsonPreview, null, 2)}</pre>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={(e) => handleSubmitRequest(e, true)}>บันทึก Draft</button>
                <button type="submit" className="btn btn-primary">ส่งคำร้อง (Submit)</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail / Tracking / Assignment / Fulfillment Modal */}
      {selectedSr && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>{selectedSr.request_no} — {selectedSr.subject}</h3>
                <div className="kpi-sub">SLA Response: {selectedSr.sla_response_due} · Resolution: {selectedSr.sla_resolution_due}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedId(null)}>ปิด</button>
            </div>
            <div className="modal-body">
              <div className="section-box">
                <div className="section-box-title">9. Request Tracking</div>
                <div className="stepper">
                  {SR_TRACKING_STEPS.map((st, idx) => {
                    const curIdx = SR_TRACKING_STEPS.indexOf(selectedSr.status);
                    const cls = selectedSr.status === st ? 'current' : curIdx > idx ? 'done' : '';
                    return (
                      <button
                        key={st}
                        type="button"
                        className={`step-pill ${cls}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => updateServiceRequest(selectedSr.request_id, { status: st })}
                      >
                        {idx + 1}. {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid-2" style={{ marginBottom: 14 }}>
                <div className="section-box" style={{ marginBottom: 0 }}>
                  <div className="section-box-title"><UserCheck size={15} /> 6. Request Assignment</div>
                  <div className="form-group" style={{ marginBottom: 8 }}>
                    <label className="form-label">ทีมที่รับผิดชอบ</label>
                    <select
                      className="form-control"
                      value={selectedSr.assigned_team || ''}
                      onChange={(e) =>
                        updateServiceRequest(selectedSr.request_id, {
                          assigned_team: e.target.value,
                          assignment_status: 'Assigned',
                          status: selectedSr.status === 'Approved' ? 'Assigned' : selectedSr.status,
                          assigned_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
                        })
                      }
                    >
                      <option value="">-- เลือกทีม --</option>
                      {FULFILLMENT_TEAMS.map((tm) => <option key={tm} value={tm}>{tm}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">เจ้าหน้าที่ผู้ดำเนินการ</label>
                    <select
                      className="form-control"
                      value={selectedSr.assigned_user || ''}
                      onChange={(e) =>
                        updateServiceRequest(selectedSr.request_id, {
                          assigned_user: e.target.value,
                          assignment_status: 'Accepted',
                          accepted_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
                        })
                      }
                    >
                      <option value="">-- เลือกเจ้าหน้าที่ --</option>
                      {db.users.filter((u) => u.role !== 'Employee').map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="section-box" style={{ marginBottom: 0 }}>
                  <div className="section-box-title">7. Request Fulfillment (Work Log)</div>
                  <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                    <input className="form-control" placeholder="เริ่ม (09:00)" value={worklogForm.start_time} onChange={(e) => setWorklogForm({ ...worklogForm, start_time: e.target.value })} />
                    <input className="form-control" placeholder="สิ้นสุด (09:30)" value={worklogForm.end_time} onChange={(e) => setWorklogForm({ ...worklogForm, end_time: e.target.value })} />
                  </div>
                  <input
                    className="form-control"
                    style={{ marginBottom: 8 }}
                    placeholder="บันทึกการดำเนินงาน..."
                    value={worklogForm.note}
                    onChange={(e) => setWorklogForm({ ...worklogForm, note: e.target.value })}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        if (!worklogForm.note.trim()) return;
                        addSrWorklog(selectedSr.request_id, worklogForm);
                        updateServiceRequest(selectedSr.request_id, { status: 'In Progress' });
                        setWorklogForm({ ...worklogForm, note: '' });
                      }}
                    >
                      บันทึก Work Log
                    </button>
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() =>
                        updateServiceRequest(selectedSr.request_id, {
                          status: 'Completed',
                          fulfillment_result: 'ดำเนินการเสร็จสิ้น',
                        })
                      }
                    >
                      ปิดงาน (Completed)
                    </button>
                  </div>
                </div>
              </div>

              {selectedSr.fulfillment_worklogs.length > 0 && (
                <div className="section-box">
                  <div className="section-box-title">ประวัติการดำเนินการ</div>
                  {selectedSr.fulfillment_worklogs.map((w) => (
                    <div key={w.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                      <strong>{w.author_name}</strong> ({w.start_time} - {w.end_time}) · {w.note}
                    </div>
                  ))}
                </div>
              )}

              {selectedSr.status === 'Completed' && (
                <div className="section-box">
                  <div className="section-box-title"><Star size={15} /> 11. Request Feedback</div>
                  {selectedSr.feedback_rating ? (
                    <div>คะแนน: {'★'.repeat(selectedSr.feedback_rating)} ({selectedSr.feedback_rating}/5) — "{selectedSr.feedback_comment}"</div>
                  ) : (
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <select className="form-control" value={feedbackRating} onChange={(e) => setFeedbackRating(Number(e.target.value))}>
                        <option value={5}>5 ดาว (ดีมาก)</option>
                        <option value={4}>4 ดาว (ดี)</option>
                        <option value={3}>3 ดาว (ปานกลาง)</option>
                        <option value={2}>2 ดาว (ควรปรับปรุง)</option>
                        <option value={1}>1 ดาว (ไม่พึงพอใจ)</option>
                      </select>
                      <input className="form-control" style={{ flex: 1 }} placeholder="ความคิดเห็นเพิ่มเติม..." value={feedbackComment} onChange={(e) => setFeedbackComment(e.target.value)} />
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => updateServiceRequest(selectedSr.request_id, { feedback_rating: feedbackRating, feedback_comment: feedbackComment })}
                      >
                        ส่งผลประเมิน
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
