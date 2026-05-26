import { useEffect, useMemo, useState } from 'react';
import { toast, Toaster } from 'sonner';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { SiteSetup } from './components/SiteSetup';
import { PreviewReview } from './components/PreviewReview';
import { EmailDraftModal } from './components/EmailDraftModal';
import { Analytics } from './components/Analytics';
import { EmailTemplates } from './components/EmailTemplates';
import { desktopApi } from './lib/api';
import type { AppState, CoiRecord, CoiType, ThemeMode } from './types';

const initialState: AppState = {
  sites: {},
  defaultSite: '',
  lastCoiType: 'tenant',
  contactListEnabled: false,
  lastContactListPath: '',
  coiFilePath: '',
  selectedOutlookSender: 'admincos@alturas.com',
  outlookAccounts: [
    { label: 'Default Outlook account', email: '', type: 'default' },
    { label: 'admincos@alturas.com [shared mailbox]', email: 'admincos@alturas.com', type: 'shared' },
  ],
  theme: 'dark',
  emailTemplates: [],
  previewRecords: [],
  previewSummary: {
    expired: 0,
    expiringSoon: 0,
    missingAttachments: 0,
    missingEmails: 0,
    draftCount: 0,
    total: 0,
  },
  analyticsSummary: {
    totalContactAttempts: 0,
    uniqueEntitiesTracked: 0,
    repeatNonCompliant: 0,
    averageAttempts: 0,
    tenantAttempts: 0,
    vendorAttempts: 0,
    mostContacted: [],
    bySite: [],
  },
  analyticsEntities: [],
};

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [state, setState] = useState<AppState>(initialState);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<CoiRecord | null>(null);

  useEffect(() => {
    desktopApi
      .getState()
      .then(setState)
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);

  const selectedSiteName = useMemo(() => {
    if (state.defaultSite && state.sites[state.defaultSite]) return state.defaultSite;
    return Object.keys(state.sites)[0] ?? '';
  }, [state.defaultSite, state.sites]);

  const runPreview = async (payload: {
    siteName: string;
    coiType: CoiType;
    coiFilePath: string;
    contactListEnabled: boolean;
    contactListPath: string;
    selectedOutlookSender: string;
  }) => {
    setBusy(true);
    try {
      const nextState = await desktopApi.preview(payload);
      setState(nextState);
      setActiveView('preview');
      toast.success(`Found ${nextState.previewSummary.total} COIs needing attention.`);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateDrafts = async () => {
    setBusy(true);
    try {
      const result = await desktopApi.createDrafts(state.selectedOutlookSender);
      setState(result.state);
      if (result.errors.length) {
        toast.warning(`Opened ${result.created} drafts with ${result.errors.length} issue(s).`);
      } else {
        toast.success(`Opened ${result.created} Outlook draft(s).`);
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleExportAnalytics = async () => {
    setBusy(true);
    try {
      const path = await desktopApi.exportAnalytics();
      if (path) toast.success(`Analytics exported to ${path}`);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleThemeChange = async (theme: ThemeMode) => {
    setState((current) => ({ ...current, theme }));
    try {
      const nextState = await desktopApi.saveTheme(theme);
      setState(nextState);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleOpenEmailModal = (record: CoiRecord) => {
    setSelectedRecord(record);
    setEmailModalOpen(true);
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <Dashboard
            state={state}
            selectedSiteName={selectedSiteName}
            loading={loading}
            busy={busy}
            onStateChange={setState}
            onNavigate={setActiveView}
            onPreview={runPreview}
          />
        );
      case 'site-setup':
        return <SiteSetup state={state} setState={setState} />;
      case 'preview':
        return (
          <PreviewReview
            records={state.previewRecords}
            summary={state.previewSummary}
            busy={busy}
            onOpenEmailModal={handleOpenEmailModal}
            onCreateDrafts={handleCreateDrafts}
            onBack={() => setActiveView('dashboard')}
            onExportAnalytics={handleExportAnalytics}
          />
        );
      case 'analytics':
        return (
          <Analytics
            summary={state.analyticsSummary}
            entities={state.analyticsEntities}
            onStateChange={setState}
            onExport={handleExportAnalytics}
          />
        );
      case 'templates':
        return <EmailTemplates templates={state.emailTemplates} onStateChange={setState} />;
      default:
        return (
          <Dashboard
            state={state}
            selectedSiteName={selectedSiteName}
            loading={loading}
            busy={busy}
            onStateChange={setState}
            onNavigate={setActiveView}
            onPreview={runPreview}
          />
        );
    }
  };

  return (
    <div className={`size-full flex bg-background ${state.theme === 'dark' ? 'dark' : ''}`}>
      <Sidebar activeView={activeView} onViewChange={setActiveView} theme={state.theme} onThemeChange={handleThemeChange} />
      <main className="flex-1 overflow-hidden">{renderView()}</main>
      <EmailDraftModal
        isOpen={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        record={selectedRecord}
        templates={state.emailTemplates}
        selectedSender={state.selectedOutlookSender}
      />
      <Toaster richColors theme={state.theme} position="top-right" />
    </div>
  );
}
