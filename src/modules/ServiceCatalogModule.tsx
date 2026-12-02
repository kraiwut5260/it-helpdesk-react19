import { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { useHelpDesk } from '../context/HelpDeskContext';
import type { ServiceCatalogItem } from '../types/helpdesk';

export function ServiceCatalogModule({ onRequestService }: { onRequestService: () => void }) {
  const { db, setDb } = useHelpDesk();
  const [catFilter, setCatFilter] = useState('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState<Omit<ServiceCatalogItem, 'service_id'>>({
    service_code: 'SRV013',
    service_name: '',
    service_description: '',
    service_category: 'Application',
    required_fields: ['เหตุผลความจำเป็น'],
    required_attachments: false,
    approval_required: true,
    approval_level: 'Department Manager',
    sla_response_time: '4 ชั่วโมง',
    sla_resolution_time: '1 วัน',
    responsible_department: 'IT Support',
    active_status: true,
  });

  const categories = Array.from(new Set(db.serviceCatalog.map((s) => s.service_category)));
  const items = db.serviceCatalog.filter((s) => catFilter === 'ALL' || s.service_category === catFilter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.service_name.trim()) return;
    setDb((prev) => ({
      ...prev,
      serviceCatalog: [
        ...prev.serviceCatalog,
        { ...newItem, service_id: prev.serviceCatalog.length + 1 },
      ],
    }));
    setShowAdd(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Catalog (จัดการรายการบริการ IT)</h1>
          <p className="page-subtitle">กำหนดรายการบริการ SRV001–SRV012, เงื่อนไขการอนุมัติ, SLA และหน่วยงานผู้รับผิดชอบ</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> เพิ่มรายการบริการ
        </button>
      </div>

      <div className="filter-bar">
        <button className={`btn btn-sm ${catFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCatFilter('ALL')}>
          ทั้งหมด ({db.serviceCatalog.length})
        </button>
        {categories.map((c) => (
          <button key={c} className={`btn btn-sm ${catFilter === c ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCatFilter(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="grid-3">
        {items.map((item) => (
          <div key={item.service_id} className="card">
            <div className="card-header">
              <div>
                <span className="badge badge-blue">{item.service_code}</span>{' '}
                <span className="badge badge-gray">{item.service_category}</span>
              </div>
              <button
                className={`badge ${item.active_status ? 'badge-green' : 'badge-red'}`}
                style={{ border: 'none', cursor: 'pointer' }}
                onClick={() =>
                  setDb((prev) => ({
                    ...prev,
                    serviceCatalog: prev.serviceCatalog.map((s) =>
                      s.service_id === item.service_id ? { ...s, active_status: !s.active_status } : s
                    ),
                  }))
                }
              >
                {item.active_status ? 'Active' : 'Inactive'}
              </button>
            </div>
            <div className="card-body">
              <h3 style={{ fontSize: 15, marginBottom: 6 }}><BookOpen size={14} style={{ verticalAlign: 'middle' }} /> {item.service_name}</h3>
              <p className="kpi-sub" style={{ marginBottom: 10 }}>{item.service_description}</p>
              <div className="kpi-sub"><strong>Required Fields:</strong> {item.required_fields.join(', ')}</div>
              <div className="kpi-sub"><strong>Approval:</strong> {item.approval_required ? item.approval_level : 'ไม่ต้องอนุมัติ'}</div>
              <div className="kpi-sub"><strong>SLA:</strong> Response {item.sla_response_time} / Resolution {item.sla_resolution_time}</div>
              <div className="kpi-sub" style={{ marginBottom: 12 }}><strong>ผู้รับผิดชอบ:</strong> {item.responsible_department}</div>
              <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={onRequestService}>
                ยื่นคำร้องบริการนี้
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>เพิ่มรายการใน Service Catalog</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowAdd(false)}>ปิด</button>
            </div>
            <form onSubmit={handleAdd} className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Service Code</label>
                  <input className="form-control" value={newItem.service_code} onChange={(e) => setNewItem({ ...newItem, service_code: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-control" value={newItem.service_category} onChange={(e) => setNewItem({ ...newItem, service_category: e.target.value })} />
                </div>
                <div className="form-group full">
                  <label className="form-label">Service Name *</label>
                  <input required className="form-control" value={newItem.service_name} onChange={(e) => setNewItem({ ...newItem, service_name: e.target.value })} />
                </div>
                <div className="form-group full">
                  <label className="form-label">Description</label>
                  <textarea rows={2} className="form-control" value={newItem.service_description} onChange={(e) => setNewItem({ ...newItem, service_description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">SLA Response</label>
                  <input className="form-control" value={newItem.sla_response_time} onChange={(e) => setNewItem({ ...newItem, sla_response_time: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">SLA Resolution</label>
                  <input className="form-control" value={newItem.sla_resolution_time} onChange={(e) => setNewItem({ ...newItem, sla_resolution_time: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary">บันทึก</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
