import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle, ChevronLeft, Clock, Download, Mail, Paperclip, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { formatDisplayDate } from '../lib/format';
import type { CoiRecord, PreviewSummary } from '../types';

interface PreviewReviewProps {
  records: CoiRecord[];
  summary: PreviewSummary;
  busy: boolean;
  onOpenEmailModal: (record: CoiRecord) => void;
  onCreateDrafts: () => void;
  onBack: () => void;
  onExportAnalytics: () => void;
}

export function PreviewReview({
  records,
  summary,
  busy,
  onOpenEmailModal,
  onCreateDrafts,
  onBack,
  onExportAnalytics,
}: PreviewReviewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredRecords = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return records.filter((record) => {
      const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
      const matchesSearch =
        !needle ||
        `${record.property} ${record.tenantVendor} ${record.email} ${record.attachmentName ?? ''}`.toLowerCase().includes(needle);
      return matchesStatus && matchesSearch;
    });
  }, [records, searchQuery, statusFilter]);

  const getStatusBadge = (status: CoiRecord['status']) => {
    const styles = {
      expired: { bg: 'bg-destructive/10', text: 'text-destructive', icon: AlertCircle, label: 'Expired' },
      'expiring-soon': { bg: 'bg-warning/10', text: 'text-warning', icon: Clock, label: 'Expiring Soon' },
    };
    const config = styles[status];
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg ${config.bg} ${config.text} text-xs`}>
        <Icon className="w-3.5 h-3.5" />
        {config.label}
      </span>
    );
  };

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="max-w-[1600px] mx-auto p-8 space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl tracking-tight text-foreground">Preview & Review</h1>
          <p className="text-muted-foreground">Confirm records before creating Outlook drafts. Draft creation also updates analytics history.</p>
        </div>

        <div className="grid grid-cols-4 gap-6">
          {[
            { label: 'Expired COIs', value: summary.expired, icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
            { label: 'Expiring Soon', value: summary.expiringSoon, icon: Clock, color: 'text-warning', bg: 'bg-warning/10' },
            { label: 'Missing Attachments', value: summary.missingAttachments, icon: Paperclip, color: 'text-primary', bg: 'bg-primary/10' },
            { label: 'Missing Emails', value: summary.missingEmails, icon: X, color: 'text-muted-foreground', bg: 'bg-muted' },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="bg-card border border-border rounded-2xl p-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">{item.label}</p>
                    <p className="text-3xl text-foreground">{item.value}</p>
                  </div>
                  <div className={`p-4 rounded-xl ${item.bg}`}>
                    <Icon className={`w-8 h-8 ${item.color}`} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-border space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl text-foreground">COI Records</h2>
              <div className="flex items-center gap-3">
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="px-4 py-2 bg-input border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                >
                  <option value="all">All statuses</option>
                  <option value="expired">Expired</option>
                  <option value="expiring-soon">Expiring Soon</option>
                </select>
                <button
                  onClick={onExportAnalytics}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-muted rounded-lg transition-colors text-sm text-muted-foreground"
                >
                  <Download className="w-5 h-5" />
                  Export Analytics
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by property, tenant/vendor, email, or attachment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-input border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="sticky top-0 bg-elevated-surface border-b border-border">
                <tr>
                  <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Property</th>
                  <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Tenant/Vendor</th>
                  <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Expiry Date</th>
                  <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-center text-xs text-muted-foreground uppercase tracking-wider">Attachment</th>
                  <th className="px-6 py-4 text-right text-xs text-muted-foreground uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRecords.map((record, index) => (
                  <motion.tr
                    key={record.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="text-sm text-foreground">{record.property}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-foreground">{record.tenantVendor}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <span className="text-sm text-foreground">{formatDisplayDate(record.expiryDate)}</span>
                        <p className="text-xs text-muted-foreground">
                          {record.daysUntilExpiry >= 0 ? `${record.daysUntilExpiry} days` : `${Math.abs(record.daysUntilExpiry)} days ago`}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-muted-foreground font-mono">{record.email || 'Missing'}</span>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(record.status)}</td>
                    <td className="px-6 py-4 text-center">
                      {record.hasAttachment ? (
                        <CheckCircle className="w-5 h-5 text-success mx-auto" />
                      ) : (
                        <X className="w-5 h-5 text-muted-foreground mx-auto" />
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => onOpenEmailModal(record)}
                        className="px-4 py-2 bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary rounded-lg transition-colors text-sm"
                      >
                        Preview Email
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <div className="sticky bottom-0 bg-elevated-surface border border-border p-6 rounded-2xl shadow-2xl">
          <div className="flex items-center justify-between max-w-[1600px] mx-auto">
            <button onClick={onBack} className="flex items-center gap-2 px-6 py-3 border border-border hover:bg-muted text-foreground rounded-xl transition-colors">
              <ChevronLeft className="w-5 h-5" />
              Back
            </button>
            <div className="text-sm text-muted-foreground">{summary.draftCount} emails ready to draft</div>
            <button
              disabled={summary.draftCount === 0 || busy}
              onClick={onCreateDrafts}
              className="flex items-center gap-2 px-8 py-3 bg-primary disabled:opacity-40 disabled:cursor-not-allowed hover:bg-hover-blue text-primary-foreground rounded-xl transition-all shadow-2xl shadow-primary/30"
            >
              <Mail className="w-5 h-5" />
              {busy ? 'Creating...' : 'Create Outlook Drafts'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
