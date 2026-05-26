export type CoiType = 'tenant' | 'vendor';
export type ThemeMode = 'light' | 'dark';

export interface SiteProfile {
  name: string;
  template_folder: string;
  property_templates: Record<string, string>;
  updated_at?: string;
}

export interface OutlookAccount {
  label: string;
  email: string;
  type: 'default' | 'account' | 'shared';
}

export interface EmailTemplate {
  id: string;
  name: string;
  coiType: CoiType;
  condition: 'expired' | 'expiring-soon' | 'multiple';
  timeline: string;
  subject: string;
  body: string;
}

export interface CoiRecord {
  id: string;
  property: string;
  tenantVendor: string;
  expiryDate: string;
  expiryDateIso?: string;
  email: string;
  status: 'expired' | 'expiring-soon';
  hasAttachment: boolean;
  attachmentName?: string;
  daysUntilExpiry: number;
  warnings: string[];
  coiType: CoiType;
}

export interface PreviewSummary {
  expired: number;
  expiringSoon: number;
  missingAttachments: number;
  missingEmails: number;
  draftCount: number;
  total: number;
}

export interface AnalyticsEntity {
  key: string;
  site: string;
  coiType: CoiType;
  name: string;
  email: string;
  properties: string[];
  firstSeenDue: string;
  lastSeenDue: string;
  lastContactedAt?: string;
  timesAppearedDue: number;
  timesContacted: number;
  unresolvedAfterContact: number;
  lastStatus: string;
  lastExpiryDate: string;
}

export interface AnalyticsSummary {
  totalContactAttempts: number;
  uniqueEntitiesTracked: number;
  repeatNonCompliant: number;
  averageAttempts: number;
  tenantAttempts: number;
  vendorAttempts: number;
  mostContacted: AnalyticsEntity[];
  bySite: Array<{ site: string; attempts: number; unresolved: number }>;
}

export interface AppState {
  sites: Record<string, SiteProfile>;
  defaultSite: string;
  lastCoiType: CoiType;
  contactListEnabled: boolean;
  lastContactListPath: string;
  coiFilePath: string;
  selectedOutlookSender: string;
  outlookAccounts: OutlookAccount[];
  theme: ThemeMode;
  emailTemplates: EmailTemplate[];
  previewRecords: CoiRecord[];
  previewSummary: PreviewSummary;
  analyticsSummary: AnalyticsSummary;
  analyticsEntities: AnalyticsEntity[];
}
