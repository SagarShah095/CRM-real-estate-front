/**
 * CRM Software — Static Reference Constants & Dropdown Options
 * Zero mock/demo records: all entity data is fetched from the live backend API.
 */

export const TODAY_ISO = new Date().toISOString().slice(0, 10);

export const COMPANY_INFO = {
  name: "CRM Software",
  shortName: "CRM Software",
  edition: "Real Estate SaaS",
  city: "",
  rera: "",
  email: "",
  phone: "",
  website: "",
};

export const SAAS_PLANS = ["Basic", "Pro", "Enterprise"];

export const SAAS_MODULES = [
  "Dashboard",
  "Tasks",
  "Site Visits",
  "Calendar",
  "CRM Leads",
  "Channel Partners",
  "Bookings",
  "Campaigns",
  "Accounts",
  "Reports",
  "Support",
];

export const TEAMS = [
  "Sales Alpha",
  "Sales Beta",
  "Pre-Sales Central",
  "CP Relations",
  "Closing Team",
];

export const LEAD_STAGES = [
  "Fresh",
  "Contacted",
  "Qualified",
  "Site Visit Scheduled",
  "Site Visit Done",
  "Negotiation",
  "Booked",
  "Lost",
];

export const LEAD_SOURCES = [
  "MagicBricks",
  "99acres",
  "Meta Ads",
  "Google Ads",
  "Housing.com",
  "Channel Partner",
  "Walk-In",
  "Referral",
  "Website",
];

export const ACTIVITY_TYPES = [
  "Call",
  "Follow Up",
  "Meeting",
  "Site Visit",
  "WhatsApp",
  "Email",
  "Demo",
];

export const ENTITY_TYPES = ["Lead", "Contact", "Channel Partner", "Account"];

export const SITE_VISIT_TYPES = [
  "First Visit",
  "Re-Visit",
  "Family Visit",
  "Virtual Tour",
  "Final Negotiation Visit",
];

export const VISIT_FREQUENCIES = ["First Time", "Repeat (2nd)", "Repeat (3rd+)"];

// Empty collections — populated strictly from the backend API
export const INITIAL_PROJECTS = [];
export const INITIAL_PROPERTIES = [];
export const INITIAL_AGENTS = [];
export const INITIAL_CHANNEL_PARTNERS = [];
export const INITIAL_LEADS = [];
export const INITIAL_TASKS = [];
export const INITIAL_SITE_VISITS = [];
export const INITIAL_CUSTOM_EVENTS = [];
export const INITIAL_BOOKINGS = [];
export const INITIAL_DEALS = [];
export const INITIAL_PAYMENTS = [];
export const INITIAL_CAMPAIGNS = [];
export const INITIAL_ACCOUNTS = [];
export const INITIAL_TICKETS = [];
export const INITIAL_NOTIFICATIONS = [];
export const INITIAL_ANNOUNCEMENTS = [];
export const INITIAL_SAAS_TENANTS = [];
export const INITIAL_SAAS_INVOICES = [];
export const INITIAL_SAAS_TEAM = [];
export const INITIAL_SAAS_AUDIT_LOGS = [];
export const ACADEMY_ARTICLES = [];
export const TARGETS_DATA = {};

export const REPORT_DEFINITIONS = [
  { slug: "advance-analysis", title: "Advance Analysis", group: "Leads & Funnel", description: "Multi-dimensional breakdown of lead inflow, qualification velocity, and conversion efficiency." },
  { slug: "agent-analysis", title: "Agent Analysis", group: "Team Performance", description: "Compare sales and pre-sales agent productivity, follow-ups, visits, and closures." },
  { slug: "stage-vs-source", title: "Stage vs Source", group: "Leads & Funnel", description: "Matrix comparing lead stage progression across marketing channels and portals." },
  { slug: "lead-stage-history", title: "Lead Stage History", group: "Leads & Funnel", description: "Chronological audit trail of stage transitions and ageing per stage." },
  { slug: "qualified-stage", title: "Qualified Stage", group: "Leads & Funnel", description: "Deep-dive into qualified prospects, budget brackets, and project demand." },
  { slug: "cp-activity", title: "CP Activity", group: "Partners", description: "Channel Partner submissions, site visits, conversion rate, and RERA status." },
  { slug: "call-analysis", title: "Call Analysis", group: "Telephony", description: "Combined offline and IVR calling volume, answer rate, and average talk time." },
  { slug: "offline-calls", title: "Offline Calls", group: "Telephony", description: "SIM-based outbound and inbound calls logged by field sales agents." },
  { slug: "virtual-calls", title: "Virtual Calls", group: "Telephony", description: "Cloud IVR calls, recordings status, missed callbacks, and routing queues." },
  { slug: "visit-analysis", title: "Visit Analysis", group: "Field Sales", description: "Scheduled vs completed site visits, re-visit ratio, and CP-assisted visits." },
  { slug: "attendance", title: "Attendance", group: "Team Performance", description: "Daily check-in/out summary, working hours, and leave status for CRM users." },
  { slug: "tracking", title: "Tracking", group: "Field Sales", description: "Field visit check-in locations and distance summary." },
  { slug: "communication-logs", title: "Communication Logs", group: "Telephony", description: "Unified log of SMS, WhatsApp, email, and call outreach attempts." },
  { slug: "target-achievement", title: "Target Achievement Report", group: "Team Performance", description: "Monthly revenue, booking, and site visit targets vs actual achievement." },
  { slug: "bulk-operations", title: "Bulk Operations", group: "Administration", description: "History of bulk imports, reassignments, tag updates, and exports." },
];
