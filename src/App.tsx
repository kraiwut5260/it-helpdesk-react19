import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  Briefcase,
  ClipboardList,
  Clock,
  GitBranch,
  HardDrive,
  LayoutDashboard,
  Package,
  Search,
  SearchCheck,
  Settings,
  Shield,
  Users,
  Wifi,
  Wrench,
} from 'lucide-react';
import { HelpDeskProvider, useHelpDesk } from './context/HelpDeskContext';
import { DashboardModule } from './modules/DashboardModule';
import { IncidentModule } from './modules/IncidentModule';
import { ServiceRequestModule } from './modules/ServiceRequestModule';
import { ServiceCatalogModule } from './modules/ServiceCatalogModule';
import {
  AssignmentModule,
  ChangeModule,
  KnowledgeBaseModule,
  ProblemModule,
  SlaModule,
} from './modules/ItilCoreModules';
import {
  AdminModule,
  AssetModule,
  MaintenanceModule,
  NetworkModule,
  NotificationModule,
  ReportsModule,
  SoftwareModule,
  UserAccessModule,
  VendorModule,
} from './modules/InfraAdminModules';
import type { ModuleId } from './types/helpdesk';

interface NavGroup {
  title: string;
  items: { id: ModuleId; label: string; icon: React.ReactNode; badge?: number }[];
}

function HelpDeskShell() {
  const { db, currentUser, setCurrentUserById } = useHelpDesk();
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');

  const openIncCount = db.incidents.filter((i) => i.status !== 'Closed' && i.status !== 'Resolved').length;
  const openSrCount = db.serviceRequests.filter((s) => s.status !== 'Completed' && s.status !== 'Cancelled').length;

  const navGroups: NavGroup[] = [
    {
      title: 'Service Desk',
      items: [
        { id: 'dashboard', label: '1. Dashboard', icon: <LayoutDashboard size={16} /> },
        { id: 'incident', label: '2. Incident Management', icon: <AlertTriangle size={16} />, badge: openIncCount },
        { id: 'service-request', label: '3. Service Request', icon: <ClipboardList size={16} />, badge: openSrCount },
        { id: 'service-catalog', label: '6. Service Catalog', icon: <BookOpen size={16} /> },
        { id: 'assignment', label: '8. Ticket Assignment', icon: <Users size={16} /> },
      ],
    },
    {
      title: 'ITIL & Knowledge',
      items: [
        { id: 'problem', label: '4. Problem Management', icon: <SearchCheck size={16} /> },
        { id: 'change', label: '5. Change Management', icon: <GitBranch size={16} /> },
        { id: 'sla', label: '7. SLA Management', icon: <Clock size={16} /> },
        { id: 'knowledge-base', label: '9. Knowledge Base', icon: <BookMarked size={16} /> },
      ],
    },
    {
      title: 'Infrastructure & Assets',
      items: [
        { id: 'asset', label: '10. Asset Management', icon: <HardDrive size={16} /> },
        { id: 'software', label: '11. Software License', icon: <Package size={16} /> },
        { id: 'network', label: '12. Network Management', icon: <Wifi size={16} /> },
        { id: 'maintenance', label: '14. Maintenance', icon: <Wrench size={16} /> },
        { id: 'vendor', label: '15. Vendor Management', icon: <Briefcase size={16} /> },
      ],
    },
    {
      title: 'Admin & Analytics',
      items: [
        { id: 'user-access', label: '13. User & Access', icon: <Shield size={16} /> },
        { id: 'notification', label: '16. Notification', icon: <Bell size={16} /> },
        { id: 'reports', label: '17. Report & Analytics', icon: <BarChart3 size={16} /> },
        { id: 'admin', label: '18. System Admin & JSON', icon: <Settings size={16} /> },
      ],
    },
  ];

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule onNavigate={setActiveModule} />;
      case 'incident':
        return <IncidentModule globalSearch={globalSearch} />;
      case 'service-request':
        return <ServiceRequestModule globalSearch={globalSearch} />;
      case 'problem':
        return <ProblemModule />;
      case 'change':
        return <ChangeModule />;
      case 'service-catalog':
        return <ServiceCatalogModule onRequestService={() => setActiveModule('service-request')} />;
      case 'sla':
        return <SlaModule />;
      case 'assignment':
        return <AssignmentModule />;
      case 'knowledge-base':
        return <KnowledgeBaseModule globalSearch={globalSearch} />;
      case 'asset':
        return <AssetModule />;
      case 'software':
        return <SoftwareModule />;
      case 'network':
        return <NetworkModule />;
      case 'user-access':
        return <UserAccessModule />;
      case 'maintenance':
        return <MaintenanceModule />;
      case 'vendor':
        return <VendorModule />;
      case 'notification':
        return <NotificationModule />;
      case 'reports':
        return <ReportsModule />;
      case 'admin':
        return <AdminModule />;
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon"><Activity size={18} /></div>
          <div>
            <div className="brand-title">IT Help Desk 18</div>
            <div className="brand-sub">React 19 · JSON Database</div>
          </div>
        </div>

        {navGroups.map((group) => (
          <div key={group.title} className="sidebar-group">
            <div className="sidebar-group-title">{group.title}</div>
            {group.items.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${activeModule === item.id ? 'active' : ''}`}
                onClick={() => setActiveModule(item.id)}
              >
                <span className="nav-item-left">
                  {item.icon}
                  <span className="nav-item-label">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <div className="search-box">
              <Search size={15} color="#64748b" />
              <input
                placeholder="ค้นหา Incident, Service Request, KB..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="topbar-actions">
            <button className="btn btn-secondary btn-sm" onClick={() => setActiveModule('incident')}>
              + แจ้ง Incident
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setActiveModule('service-request')}>
              + ขอใช้บริการ (SR)
            </button>
            <select
              className="form-control"
              style={{ padding: '5px 8px', fontSize: 12 }}
              value={currentUser.id}
              onChange={(e) => setCurrentUserById(e.target.value)}
              title="สลับบทบาทผู้ใช้งาน"
            >
              {db.users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="page-content">{renderModule()}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HelpDeskProvider>
      <HelpDeskShell />
    </HelpDeskProvider>
  );
}
