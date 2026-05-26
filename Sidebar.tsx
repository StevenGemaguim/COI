import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Clock, FolderCog, Mail, RefreshCw, RotateCcw, Trash2, Upload, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { desktopApi } from '../lib/api';
import type { AppState, CoiType } from '../types';

interface DashboardProps {
  state: AppState;
  selectedSiteName: string;
  loading: boolean;
  busy: boolean;
  onStateChange: (state: AppState) => void;
  onNavigate: (view: string) => void;
  onPreview: (payload: {
    siteName: string;
    coiType: CoiType;
    coiFilePath: string;
    contactListEnabled: boolean;
    contactListPath: string;
    selectedOutlookSender: string;
  }) => void;
}

export function Dashboard({ state, selectedSiteName, loading, busy, onStateChange, onNavigate, onPreview }: DashboardProps) {
  const [siteName, setSiteName] = useState(selectedSiteName);
  const [coiType, setCoiType] = useState<CoiType>(state.lastCoiType);
  const [coiFilePath, setCoiFilePath] = useState(state.coiFilePath);
  const [contactListEnabled, setContactListEnabled] = useState(state.contactListEnabled);
  const [contactListPath, setContactListPath] = useState(state.lastContactListPath);
  const [selectedSender, setSelectedSender] = useState(state.selectedOutlookSender);

  useEffect(() => {
    if (selectedSiteName) setSiteName(selectedSiteName);
  }, [selectedSiteName]);

  useEffect(() => {
    setCoiType(state.lastCoiType);
  }, [state.lastCoiType]);

  useEffect(() => {
    setCoiFilePath(state.coiFilePath);
  }, [state.coiFilePath]);

  useEffect(() => {
    setContactListEnabled(state.contactListEnabled);
  }, [state.contactListEnabled]);

  useEffect(() => {
    setContactListPath(state.lastContactListPath);
  }, [state.lastContactListPath]);

  useEffect(() => {
    setSelectedSender(state.selectedOutlookSender || 'admincos@alturas.com');
  }, [state.selectedOutlookSender]);

  const siteOptions = Object.keys(state.sites);
  const effectiveSite = siteName || selectedSiteName;
  const hasSite = Boolean(effectiveSite);
  const senderOptions = state.outlookAccounts.length
    ? state.outlookAccounts
    : [
        { label: 'Default Outlook account', email: '', type: 'default' as const },
        { label: 'admincos@alturas.com [shared mailbox]', email: 'admincos@alturas.com', type: 'shared' as const },
      ];

  const stats = [
    { label: 'Expired COIs', value: state.previewSummary.expired, icon: AlertCircle, color: 'text-destructive', bgColor: 'bg-destructive/10' },
    { label: 'Expiring Soon', value: state.previewSummary.expiringSoon, icon: Clock, color: 'text-warning', bgColor: 'bg-warning/10' },
    { label: 'Draft Emails Ready', value: state.previewSummary.draftCount, icon: CheckCircle, color: 'text-success', bgColor: 'bg-success/10' },
    { label: 'Total Contact Attempts', value: state.analyticsSummary.totalContactAttempts, icon: Users, color: 'text-primary', bgColor: 'bg-primary/10' },
  ];

  const chooseCoiFile = async () => {
    const path = await desktopApi.chooseExcelFile('Select COI Excel workbook');
    if (path) setCoiFilePath(path);
  };

  const chooseContactList = async () => {
    const path = await desktopApi.chooseExcelFile('Select tenant contact list');
    if (path) setContactListPath(path);
  };

  const refreshAccounts = async () => {
    try {
      const accounts = await desktopApi.refreshOutlookAccounts();
      onStateChange({ ...state, outlookAccounts: accounts });
      toast.success('Outlook senders refreshed.');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const changeSender = async (sender: string) => {
    setSelectedSender(sender);
    onStateChange({ ...state, selectedOutlookSender: sender });
    try {
      const nextState = await desktopApi.saveOutlookSender(sender);
      onStateChange(nextState);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const clearRunData = async () => {
    if (!window.confirm('Clear analytics, expired/expiring preview records, and the selected COI workbook? Site setup will stay saved.')) return;
    try {
      const nextState = await desktopApi.clearRunData();
      onStateChange(nextState);
      setCoiFilePath('');
      toast.success('Run data cleared. Site setup was kept.');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const resetTool = async () => {
    if (!window.confirm('Reset the entire tool to first-time setup? This removes sites, templates, analytics, and saved paths.')) return;
    try {
      const nextState = await desktopApi.resetTool();
      onStateChange(nextState);
      setSiteName('');
      setCoiFilePath('');
      setContactListPath('');
      toast.success('Tool reset to first-time setup.');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden bg-background">
      <div className="max-w-7xl mx-auto p-8 space-y-8">
        <div className="flex items-start justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl tracking-tight text-foreground">COI Command Center</h1>
            <p className="text-muted-foreground">Upload workbooks, review exceptions, draft emails, and track follow-up history.</p>
          </div>
          <button
            onClick={() => onNavigate('site-setup')}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground transition-colors"
          >
            <FolderCog className="w-5 h-5" />
            Site Setup
          </button>
        </div>

        <div className="grid grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="bg-card border border-border rounded-2xl p-6 min-w-0"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-4xl text-foreground">{loading ? '...' : stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-2xl p-8 space-y-5 min-w-0"
          >
            <div>
              <h2 className="text-2xl text-foreground">Run Review</h2>
              <p className="text-sm text-muted-foreground mt-1">Select the site, sender, COI type, and workbook.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-foreground">Site</label>
              <select
                value={effectiveSite}
                onChange={(event) => setSiteName(event.target.value)}
                className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
              >
                {siteOptions.length === 0 ? <option>No sites configured</option> : null}
                {siteOptions.map((site) => (
                  <option key={site}>{site}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm text-foreground">Outlook sender</label>
                <button
                  type="button"
                  onClick={refreshAccounts}
                  className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
              </div>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <select
                  value={selectedSender}
                  onChange={(event) => changeSender(event.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                >
                  {senderOptions.map((account) => (
                    <option key={`${account.type}-${account.email || 'default'}`} value={account.email}>
                      {account.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(['tenant', 'vendor'] as CoiType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setCoiType(type)}
                  className={`px-4 py-3 rounded-xl transition-colors capitalize ${
                    coiType === type ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {type} COIs
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <label className="text-sm text-foreground">COI Excel Workbook</label>
              <button
                onClick={chooseCoiFile}
                className="w-full border-2 border-dashed border-border rounded-xl p-5 hover:border-primary hover:bg-primary/5 transition-all group text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Upload className="w-6 h-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground truncate">{coiFilePath || 'Choose COI workbook'}</p>
                    <p className="text-xs text-muted-foreground mt-1">Supports .xlsx, .xlsm, and .xls files</p>
                  </div>
                </div>
              </button>
            </div>

            {coiType === 'tenant' && (
              <div className="space-y-3">
                <label className="flex items-center gap-3 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={contactListEnabled}
                    onChange={(event) => setContactListEnabled(event.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Use separate tenant contact list
                </label>
                {contactListEnabled && (
                  <button
                    onClick={chooseContactList}
                    className="w-full px-4 py-3 bg-input border border-border rounded-xl text-left text-sm text-foreground hover:border-primary transition-colors truncate"
                  >
                    {contactListPath || 'Choose contact list workbook'}
                  </button>
                )}
              </div>
            )}

            <button
              disabled={!hasSite || !coiFilePath || busy}
              onClick={() =>
                onPreview({
                  siteName: effectiveSite,
                  coiType,
                  coiFilePath,
                  contactListEnabled,
                  contactListPath,
                  selectedOutlookSender: selectedSender,
                })
              }
              className="w-full px-8 py-4 bg-primary disabled:opacity-40 disabled:cursor-not-allowed hover:bg-hover-blue text-primary-foreground rounded-xl transition-all shadow-2xl shadow-primary/30"
            >
              {busy ? 'Processing...' : 'Preview COIs'}
            </button>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={clearRunData}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear Run Data
              </button>
              <button
                type="button"
                onClick={resetTool}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Tool
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-card to-elevated-surface border border-border rounded-2xl p-8 space-y-6 min-w-0"
          >
            <div>
              <h2 className="text-2xl text-foreground">Follow-Up Intelligence</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-muted/50 border border-border p-5">
                <p className="text-sm text-muted-foreground">Repeat non-compliant</p>
                <p className="text-3xl text-foreground mt-2">{state.analyticsSummary.repeatNonCompliant}</p>
              </div>
              <div className="rounded-xl bg-muted/50 border border-border p-5">
                <p className="text-sm text-muted-foreground">Average attempts</p>
                <p className="text-3xl text-foreground mt-2">{state.analyticsSummary.averageAttempts.toFixed(1)}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg text-foreground">Most Contacted</h3>
              {state.analyticsSummary.mostContacted.length === 0 ? (
                <p className="text-sm text-muted-foreground">No contact history yet.</p>
              ) : (
                state.analyticsSummary.mostContacted.slice(0, 5).map((entity) => (
                  <div key={entity.key} className="flex items-center justify-between rounded-xl bg-background border border-border p-4">
                    <div className="min-w-0">
                      <p className="text-sm text-foreground truncate">{entity.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{entity.site} - {entity.properties.join(', ')}</p>
                    </div>
                    <span className="text-sm text-primary">{entity.timesContacted} attempts</span>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => onNavigate('analytics')}
              className="w-full px-6 py-3 border border-border hover:bg-muted text-foreground rounded-xl transition-colors"
            >
              Open Analytics
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
