export type ModuleId =
  | 'dashboard'
  | 'incident'
  | 'service-request'
  | 'problem'
  | 'change'
  | 'service-catalog'
  | 'sla'
  | 'assignment'
  | 'knowledge-base'
  | 'asset'
  | 'software'
  | 'network'
  | 'user-access'
  | 'maintenance'
  | 'vendor'
  | 'notification'
  | 'reports'
  | 'admin';

export type ImpactUrgency = 'High' | 'Medium' | 'Low';
export type PriorityCode = 'P1' | 'P2' | 'P3' | 'P4';
export type SeverityCode = 'S1' | 'S2' | 'S3' | 'S4';

export type IncidentStatus =
  | 'New'
  | 'Logged'
  | 'Categorized'
  | 'Prioritized'
  | 'Assigned'
  | 'In Progress'
  | 'Pending'
  | 'Escalated'
  | 'Resolved'
  | 'Closed';

export type ServiceRequestStatus =
  | 'Draft'
  | 'Submitted'
  | 'Pending Approval'
  | 'Approved'
  | 'Assigned'
  | 'In Progress'
  | 'Pending User'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled';

export type ApprovalStatus = 'Pending Approval' | 'Approved' | 'Rejected' | 'Cancelled';

export interface Department {
  id: number;
  code: string;
  name: string;
}

export interface LocationItem {
  id: string;
  name: string;
  building: string;
}

export interface UserAccount {
  id: string;
  emp_code: string;
  name: string;
  email: string;
  role: 'Employee' | 'Department Manager' | 'IT Manager' | 'IT Support' | 'Admin';
  department_id: number;
  team_id?: string;
  status: 'Active' | 'Inactive';
}

export interface SupportTeam {
  id: string;
  name: string;
  lead_user_id: string;
  email: string;
}

export interface IncidentType {
  id: string;
  code: string;
  name: string;
  example: string;
  categories: string[];
}

export interface SLAPolicy {
  id: string;
  name: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low' | PriorityCode;
  response_minutes: number;
  resolution_minutes: number;
  business_hours_only: boolean;
}

export interface WorkLogEntry {
  id: string;
  author_id: string;
  author_name: string;
  timestamp: string;
  start_time?: string;
  end_time?: string;
  note: string;
  outcome?: string;
}

export interface Incident {
  // A. Incident Information
  incident_id: string;
  incident_no: string;
  incident_date: string;
  reported_date: string;
  incident_type_id: string;
  category_id: string;
  sub_category_id: string;
  subject: string;
  description: string;
  source_type: 'Web Portal' | 'Email' | 'Phone' | 'LINE' | 'Monitoring';
  status: IncidentStatus;

  // B. Affected Information
  affected_user_id: string;
  affected_department_id: number;
  affected_location_id: string;
  affected_user_count: number;
  service_id: string;
  asset_id: string;
  system_id: string;

  // C. Impact & Priority
  impact_level: ImpactUrgency;
  urgency_level: ImpactUrgency;
  severity: SeverityCode;
  priority: PriorityCode;
  sla_id: string;
  response_due_date: string;
  resolution_due_date: string;
  sla_breached: boolean;

  // D. Assignment Information
  assign_group_id: string;
  assign_user_id: string;
  assign_date: string;
  accept_date: string;
  escalation_level: number;
  escalation_date: string;

  // E. Resolution Information
  root_cause: string;
  resolution_code: string;
  resolution_detail: string;
  workaround: string;
  downtime_minutes: number;
  resolved_by: string;
  resolved_date: string;
  closed_by: string;
  closed_date: string;

  worklogs: WorkLogEntry[];
}

export interface ServiceCatalogItem {
  service_id: number;
  service_code: string;
  service_name: string;
  service_description: string;
  service_category: string;
  required_fields: string[];
  required_attachments: boolean;
  approval_required: boolean;
  approval_level: string;
  sla_response_time: string;
  sla_resolution_time: string;
  responsible_department: string;
  active_status: boolean;
}

export interface RequestAttachment {
  file_name: string;
  file_path: string;
}

export interface ServiceRequest {
  request_id: string;
  request_no: string;
  request_date: string;
  request_by: string;
  department_id: number;
  service_id: number;
  request_type:
    | 'Hardware Request'
    | 'Software Request'
    | 'Account Request'
    | 'Access Permission'
    | 'Network Request'
    | 'Email Request'
    | 'IT Consultation'
    | 'Other Request';
  subject: string;
  description: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low' | 'NORMAL';
  required_date: string;
  attachments: RequestAttachment[];
  status: ServiceRequestStatus;

  // Approval
  approval_status: ApprovalStatus;
  dept_manager_approved?: boolean;
  it_manager_approved?: boolean;
  approval_remark?: string;

  // Assignment
  assignment_id?: string;
  assigned_team?: string;
  assigned_user?: string;
  assigned_date?: string;
  accepted_date?: string;
  assignment_status?: 'Unassigned' | 'Assigned' | 'Accepted';
  assignment_remark?: string;

  // Fulfillment
  fulfillment_worklogs: WorkLogEntry[];
  fulfillment_result?: string;
  failure_reason?: string;

  // SLA & Feedback
  sla_response_due: string;
  sla_resolution_due: string;
  feedback_rating?: number;
  feedback_comment?: string;
}

export interface ProblemRecord {
  problem_id: string;
  problem_no: string;
  title: string;
  description: string;
  linked_incident_nos: string[];
  root_cause: string;
  workaround: string;
  known_error: boolean;
  status: 'Open' | 'Investigating' | 'Known Error' | 'Resolved' | 'Closed';
  owner_team: string;
  created_date: string;
}

export interface ChangeRecord {
  change_id: string;
  change_no: string;
  title: string;
  change_type: 'Standard' | 'Normal' | 'Emergency';
  risk_level: 'Low' | 'Medium' | 'High';
  system_affected: string;
  planned_start: string;
  planned_end: string;
  rollback_plan: string;
  status: 'Draft' | 'Pending CAB' | 'Approved' | 'Scheduled' | 'Implemented' | 'Closed';
  requester: string;
}

export interface KnowledgeArticle {
  kb_id: string;
  kb_no: string;
  title: string;
  category: string;
  symptoms: string;
  resolution_steps: string;
  author: string;
  views: number;
  helpful_count: number;
  updated_at: string;
}

export interface AssetItem {
  asset_id: string;
  asset_tag: string;
  name: string;
  type: 'Laptop' | 'Desktop' | 'Server' | 'Printer' | 'Network Switch' | 'Monitor';
  serial_no: string;
  assigned_user_id: string;
  department_id: number;
  location_id: string;
  status: 'In Use' | 'In Stock' | 'Under Maintenance' | 'Retired';
  warranty_end: string;
}

export interface SoftwareLicense {
  license_id: string;
  software_name: string;
  vendor: string;
  license_type: 'Subscription' | 'Perpetual' | 'Volume';
  total_seats: number;
  used_seats: number;
  expiry_date: string;
  status: 'Active' | 'Expiring Soon' | 'Expired';
}

export interface NetworkDevice {
  device_id: string;
  hostname: string;
  ip_address: string;
  device_type: 'Core Switch' | 'Firewall' | 'Access Point' | 'Router' | 'VPN Gateway';
  location_id: string;
  status: 'Online' | 'Warning' | 'Offline';
  uptime: string;
}

export interface MaintenanceTask {
  task_id: string;
  title: string;
  asset_id: string;
  maintenance_type: 'Preventive' | 'Corrective';
  scheduled_date: string;
  technician: string;
  status: 'Scheduled' | 'In Progress' | 'Completed';
}

export interface VendorItem {
  vendor_id: string;
  name: string;
  service_scope: string;
  contact_person: string;
  phone: string;
  email: string;
  contract_end: string;
  sla_tier: string;
}

export interface NotificationLog {
  id: string;
  channel: 'Email' | 'LINE';
  recipient: string;
  subject: string;
  message: string;
  status: 'Sent' | 'Queued' | 'Failed';
  timestamp: string;
}

export interface SystemSettings {
  organization_name: string;
  auto_assign_enabled: boolean;
  line_notify_enabled: boolean;
  email_smtp_enabled: boolean;
  business_hours: string;
  default_sla_policy: string;
}

export interface HelpDeskDatabase {
  departments: Department[];
  locations: LocationItem[];
  users: UserAccount[];
  teams: SupportTeam[];
  incidentTypes: IncidentType[];
  slas: SLAPolicy[];
  incidents: Incident[];
  serviceCatalog: ServiceCatalogItem[];
  serviceRequests: ServiceRequest[];
  problems: ProblemRecord[];
  changes: ChangeRecord[];
  knowledgeBase: KnowledgeArticle[];
  assets: AssetItem[];
  softwareLicenses: SoftwareLicense[];
  networkDevices: NetworkDevice[];
  maintenanceTasks: MaintenanceTask[];
  vendors: VendorItem[];
  notifications: NotificationLog[];
  systemSettings: SystemSettings;
}
