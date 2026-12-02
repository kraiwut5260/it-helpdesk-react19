import { useState } from 'react';
import { Bell, Database, Download, HardDrive, Plus, RotateCcw, Upload } from 'lucide-react';
import { useHelpDesk } from '../context/HelpDeskContext';

export function AssetModule() {
  const { db, setDb } = useHelpDesk();
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');

  const addAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setDb((prev) => ({
      ...prev,
      assets: [
        {
          asset_id: `AST-${Date.now()}`,
          asset_tag: tag || `IT-NEW-${prev.assets.length + 1}`,
          name,
          type: 'Laptop',
          serial_no: `SN-${Math.floor(10000 + Math.random() * 90000)}`,
          assigned_user_id: 'EMP001',
          department_id: 10,
          location_id: 'LOC-HQ-1',
          status: 'In Use',
          warranty_end: '2029-12-31',
        },
        ...prev.assets,
      ],
    }));
    setName('');
    setTag('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Asset & Configuration Management (จัดการอุปกรณ์ IT)</h1>
          <p className="page-subtitle">ทะเบียนครุภัณฑ์ IT, Serial Number, ผู้ถือครอง และวันหมดประกัน เชื่อมโยงกับ Incident</p>
        </div>
      </div>
      <form onSubmit={addAsset} className="card" style={{ marginBottom: 18 }}>
        <div className="card-header"><span className="card-title"><HardDrive size={15} /> ลงทะเบียนอุปกรณ์ใหม่</span></div>
        <div className="card-body form-grid">
          <input className="form-control" placeholder="Asset Tag (เช่น IT-NB-2026-012)" value={tag} onChange={(e) => setTag(e.target.value)} />
          <input className="form-control" placeholder="ชื่ออุปกรณ์ / รุ่น *" value={name} onChange={(e) => setName(e.target.value)} required />
          <button type="submit" className="btn btn-primary"><Plus size={15} /> เพิ่มครุภัณฑ์</button>
        </div>
      </form>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Asset Tag</th><th>ชื่ออุปกรณ์</th><th>ประเภท</th><th>Serial</th><th>ผู้ถือครอง</th><th>สถานที่</th><th>ประกันถึง</th><th>สถานะ</th></tr></thead>
            <tbody>
              {db.assets.map((a) => (
                <tr key={a.asset_id}>
                  <td><strong>{a.asset_tag}</strong></td>
                  <td>{a.name}</td>
                  <td>{a.type}</td>
                  <td>{a.serial_no}</td>
                  <td>{db.users.find((u) => u.id === a.assigned_user_id)?.name || '-'}</td>
                  <td>{db.locations.find((l) => l.id === a.location_id)?.name || a.location_id}</td>
                  <td>{a.warranty_end}</td>
                  <td><span className="badge badge-green">{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SoftwareModule() {
  const { db } = useHelpDesk();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Software Management (จัดการ License Software)</h1>
          <p className="page-subtitle">ติดตามจำนวน Seat ที่ใช้งานจริงและวันหมดอายุของ Software License</p>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>ซอฟต์แวร์</th><th>Vendor</th><th>ประเภท</th><th>ใช้งาน / ทั้งหมด</th><th>วันหมดอายุ</th><th>สถานะ</th></tr></thead>
            <tbody>
              {db.softwareLicenses.map((s) => (
                <tr key={s.license_id}>
                  <td><strong>{s.software_name}</strong></td>
                  <td>{s.vendor}</td>
                  <td>{s.license_type}</td>
                  <td>{s.used_seats} / {s.total_seats} Seats ({Math.round((s.used_seats / s.total_seats) * 100)}%)</td>
                  <td>{s.expiry_date}</td>
                  <td><span className={`badge ${s.status === 'Active' ? 'badge-green' : 'badge-amber'}`}>{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function NetworkModule() {
  const { db, setDb } = useHelpDesk();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Network Management (บริหารเครือข่าย)</h1>
          <p className="page-subtitle">มอนิเตอร์อุปกรณ์เครือข่าย Core Switch, Firewall, Access Point และ Uptime</p>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Hostname</th><th>IP Address</th><th>ประเภท</th><th>สถานที่</th><th>Uptime</th><th>สถานะ</th></tr></thead>
            <tbody>
              {db.networkDevices.map((n) => (
                <tr key={n.device_id}>
                  <td><strong>{n.hostname}</strong></td>
                  <td><code>{n.ip_address}</code></td>
                  <td>{n.device_type}</td>
                  <td>{db.locations.find((l) => l.id === n.location_id)?.name || n.location_id}</td>
                  <td>{n.uptime}</td>
                  <td>
                    <button
                      className={`badge ${n.status === 'Online' ? 'badge-green' : n.status === 'Warning' ? 'badge-amber' : 'badge-red'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() =>
                        setDb((prev) => ({
                          ...prev,
                          networkDevices: prev.networkDevices.map((x) =>
                            x.device_id === n.device_id
                              ? { ...x, status: x.status === 'Online' ? 'Warning' : x.status === 'Warning' ? 'Offline' : 'Online' }
                              : x
                          ),
                        }))
                      }
                    >
                      {n.status}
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

export function UserAccessModule() {
  const { db, setDb } = useHelpDesk();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User & Access Management (จัดการบัญชีและสิทธิ์ผู้ใช้)</h1>
          <p className="page-subtitle">จัดการผู้ใช้งาน บทบาท (RBAC) แผนก และสถานะบัญชี</p>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>รหัสพนักงาน</th><th>ชื่อ-นามสกุล</th><th>Email</th><th>แผนก</th><th>Role</th><th>สถานะ</th></tr></thead>
            <tbody>
              {db.users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.emp_code}</strong></td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{db.departments.find((d) => d.id === u.department_id)?.name}</td>
                  <td><span className="badge badge-blue">{u.role}</span></td>
                  <td>
                    <button
                      className={`badge ${u.status === 'Active' ? 'badge-green' : 'badge-red'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() =>
                        setDb((prev) => ({
                          ...prev,
                          users: prev.users.map((x) =>
                            x.id === u.id ? { ...x, status: x.status === 'Active' ? 'Inactive' : 'Active' } : x
                          ),
                        }))
                      }
                    >
                      {u.status}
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

export function MaintenanceModule() {
  const { db, setDb } = useHelpDesk();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Maintenance Management (บำรุงรักษาอุปกรณ์)</h1>
          <p className="page-subtitle">แผนบำรุงรักษาเชิงป้องกัน (Preventive) และเชิงแก้ไข (Corrective)</p>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>รหัสงาน</th><th>หัวข้อ</th><th>Asset</th><th>ประเภท</th><th>กำหนดการ</th><th>ช่างเทคนิค</th><th>สถานะ</th></tr></thead>
            <tbody>
              {db.maintenanceTasks.map((m) => (
                <tr key={m.task_id}>
                  <td><strong>{m.task_id}</strong></td>
                  <td>{m.title}</td>
                  <td>{m.asset_id}</td>
                  <td>{m.maintenance_type}</td>
                  <td>{m.scheduled_date}</td>
                  <td>{m.technician}</td>
                  <td>
                    <select
                      className="form-control"
                      value={m.status}
                      onChange={(e) =>
                        setDb((prev) => ({
                          ...prev,
                          maintenanceTasks: prev.maintenanceTasks.map((x) =>
                            x.task_id === m.task_id ? { ...x, status: e.target.value as typeof m.status } : x
                          ),
                        }))
                      }
                    >
                      <option>Scheduled</option><option>In Progress</option><option>Completed</option>
                    </select>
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

export function VendorModule() {
  const { db } = useHelpDesk();
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vendor Management (จัดการผู้ให้บริการภายนอก)</h1>
          <p className="page-subtitle">ข้อมูลคู่สัญญา MA, ขอบเขตบริการ, ผู้ติดต่อ และ SLA Tier</p>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>ชื่อบริษัท</th><th>ขอบเขตบริการ</th><th>ผู้ติดต่อ</th><th>เบอร์โทร / Email</th><th>SLA Tier</th><th>วันสิ้นสุดสัญญา</th></tr></thead>
            <tbody>
              {db.vendors.map((v) => (
                <tr key={v.vendor_id}>
                  <td><strong>{v.name}</strong></td>
                  <td>{v.service_scope}</td>
                  <td>{v.contact_person}</td>
                  <td>{v.phone}<div className="kpi-sub">{v.email}</div></td>
                  <td><span className="badge badge-purple">{v.sla_tier}</span></td>
                  <td>{v.contract_end}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function NotificationModule() {
  const { db, pushNotification } = useHelpDesk();
  const [channel, setChannel] = useState<'LINE' | 'Email'>('LINE');
  const [recipient, setRecipient] = useState('IT Alert Group');
  const [message, setMessage] = useState('');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notification Management (แจ้งเตือน Email / LINE)</h1>
          <p className="page-subtitle">ประวัติการส่งแจ้งเตือนอัตโนมัติและทดสอบส่งข้อความผ่าน Email / LINE</p>
        </div>
      </div>
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header"><span className="card-title"><Bell size={15} /> ทดสอบส่งแจ้งเตือน</span></div>
        <div className="card-body form-grid">
          <select className="form-control" value={channel} onChange={(e) => setChannel(e.target.value as 'LINE' | 'Email')}>
            <option value="LINE">LINE Notify / Messaging</option>
            <option value="Email">Email SMTP</option>
          </select>
          <input className="form-control" placeholder="ผู้รับ" value={recipient} onChange={(e) => setRecipient(e.target.value)} />
          <input className="form-control" placeholder="ข้อความแจ้งเตือน..." value={message} onChange={(e) => setMessage(e.target.value)} />
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!message.trim()) return;
              pushNotification(channel, recipient, `[Manual Test] ${channel}`, message);
              setMessage('');
            }}
          >
            ส่งแจ้งเตือน
          </button>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>ช่องทาง</th><th>ผู้รับ</th><th>หัวข้อ</th><th>ข้อความ</th><th>เวลา</th><th>สถานะ</th></tr></thead>
            <tbody>
              {db.notifications.map((n) => (
                <tr key={n.id}>
                  <td><span className={`badge ${n.channel === 'LINE' ? 'badge-green' : 'badge-blue'}`}>{n.channel}</span></td>
                  <td>{n.recipient}</td>
                  <td><strong>{n.subject}</strong></td>
                  <td>{n.message}</td>
                  <td className="kpi-sub">{n.timestamp}</td>
                  <td><span className="badge badge-green">{n.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ReportsModule() {
  const { db } = useHelpDesk();
  const totalDowntime = db.incidents.reduce((s, i) => s + i.downtime_minutes, 0);
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Report & Analytics (รายงานและวิเคราะห์)</h1>
          <p className="page-subtitle">สรุปสถิติ Incident, Downtime, Service Request และความสอดคล้องตาม SLA</p>
        </div>
      </div>
      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-label">Total Downtime</div><div className="kpi-value">{totalDowntime} นาที</div></div>
        <div className="kpi-card"><div className="kpi-label">SLA Compliance</div><div className="kpi-value">{Math.round(((db.incidents.length - db.incidents.filter((i) => i.sla_breached).length) / Math.max(1, db.incidents.length)) * 100)}%</div></div>
        <div className="kpi-card"><div className="kpi-label">Total Assets</div><div className="kpi-value">{db.assets.length}</div></div>
        <div className="kpi-card"><div className="kpi-label">KB Articles</div><div className="kpi-value">{db.knowledgeBase.length}</div></div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header"><span className="card-title">Incidents แยกตามประเภท</span></div>
          <div className="card-body">
            {db.incidentTypes.map((t) => {
              const count = db.incidents.filter((i) => i.incident_type_id === t.id).length;
              return (
                <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                  <span><strong>{t.code}</strong> · {t.name}</span>
                  <span className="badge badge-blue">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Service Requests แยกตามหมวดบริการ</span></div>
          <div className="card-body">
            {db.serviceRequests.map((sr) => (
              <div key={sr.request_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                <span><strong>{sr.request_no}</strong> · {sr.request_type}</span>
                <span className="badge badge-gray">{sr.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminModule() {
  const { db, setDb, exportJson, importJson, resetDatabase } = useHelpDesk();
  const [importStatus, setImportStatus] = useState<string>('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importJson(String(reader.result || ''));
      setImportStatus(res.ok ? 'นำเข้าไฟล์ JSON สำเร็จ!' : `ผิดพลาด: ${res.error}`);
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Administration & JSON Database</h1>
          <p className="page-subtitle">ตั้งค่าระบบและจัดการฐานข้อมูล JSON (Export / Import / Reset / Live Inspector)</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={exportJson}><Download size={15} /> Export db.json</button>
          <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Import db.json
            <input type="file" accept=".json" hidden onChange={handleFileUpload} />
          </label>
          <button className="btn btn-danger" onClick={() => { resetDatabase(); setImportStatus('รีเซ็ตฐานข้อมูลเป็นค่าเริ่มต้นแล้ว'); }}>
            <RotateCcw size={15} /> Reset Default
          </button>
        </div>
      </div>

      {importStatus && (
        <div className="section-box" style={{ background: 'var(--primary-soft)', borderColor: 'var(--primary)' }}>
          {importStatus}
        </div>
      )}

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header"><span className="card-title">ตั้งค่าระบบทั่วไป</span></div>
        <div className="card-body form-grid">
          <div className="form-group">
            <label className="form-label">ชื่อองค์กร</label>
            <input
              className="form-control"
              value={db.systemSettings.organization_name}
              onChange={(e) =>
                setDb((prev) => ({
                  ...prev,
                  systemSettings: { ...prev.systemSettings, organization_name: e.target.value },
                }))
              }
            />
          </div>
          <div className="form-group">
            <label className="form-label">เวลาทำการ (Business Hours)</label>
            <input
              className="form-control"
              value={db.systemSettings.business_hours}
              onChange={(e) =>
                setDb((prev) => ({
                  ...prev,
                  systemSettings: { ...prev.systemSettings, business_hours: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title"><Database size={15} /> Live JSON Database Inspector (`src/data/db.json`)</span>
        </div>
        <div className="card-body">
          <pre className="code-block">{JSON.stringify(db, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
