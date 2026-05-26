import { X, Paperclip, Mail, Send, Edit3, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';
import { formatDisplayDate } from '../lib/format';
import type { CoiRecord, EmailTemplate } from '../types';

interface EmailDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: CoiRecord | null;
  templates: EmailTemplate[];
  selectedSender: string;
}

function renderTemplate(template: string, record: CoiRecord) {
  const expiryDate = formatDisplayDate(record.expiryDate);
  const duePhrase = record.status === 'expired' ? `expired on ${expiryDate}` : `will expire on ${expiryDate}`;
  const values: Record<string, string> = {
    name: record.tenantVendor,
    property_name: record.property,
    expiry_date: expiryDate,
    due_phrase: duePhrase,
    agreement_type: record.coiType === 'tenant' ? 'lease' : 'service',
    property_list: `- ${record.property} - ${record.status === 'expired' ? 'Expired on' : 'Expires on'} ${expiryDate}`,
  };
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

export function EmailDraftModal({ isOpen, onClose, record, templates, selectedSender }: EmailDraftModalProps) {
  const [subject, setSubject] = useState('Certificate of Insurance - Renewal Required');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (!record) return;
    setSubject(
      renderTemplate(
        templates.find((template) => template.id === `${record.coiType}_${record.status === 'expired' ? 'expired' : 'expiring_soon'}`)?.subject ??
          (record.status === 'expired'
            ? `Expired Certificate of Insurance - ${record.tenantVendor}`
            : `Certificate of Insurance Expiring Soon - ${record.tenantVendor}`),
        record,
      ),
    );
    setBody(
      renderTemplate(
        templates.find((template) => template.id === `${record.coiType}_${record.status === 'expired' ? 'expired' : 'expiring_soon'}`)?.body ??
          `Hello,\n\nThe COI for {name} {due_phrase}.\n\nBest regards,`,
        record,
      ),
    );
  }, [record, templates]);

  if (!isOpen || !record) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-8 pointer-events-none"
          >
            <div className="w-full max-w-5xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden pointer-events-auto">
              <div className="flex items-center justify-between px-8 py-6 border-b border-border bg-elevated-surface">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl text-foreground">Email Draft Preview</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">{record.property} • {record.tenantVendor}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-muted-foreground" />
                </button>
              </div>

              <div className="grid grid-cols-2 divide-x divide-border max-h-[70vh]">
                <div className="p-8 space-y-6 overflow-y-auto">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">To</label>
                    <input
                      type="email"
                      value={record.email}
                      className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                      readOnly
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">From</label>
                    <input
                      value={selectedSender || 'Default Outlook account'}
                      className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                      readOnly
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground flex items-center justify-between">
                      Subject
                      <button className="text-primary text-xs flex items-center gap-1 hover:underline">
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground flex items-center justify-between">
                      Message Body
                      <button className="text-primary text-xs flex items-center gap-1 hover:underline">
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    </label>
                    <textarea
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      rows={16}
                      className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all resize-none font-mono text-sm leading-relaxed"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm text-muted-foreground">Attachments</label>
                    {record.hasAttachment ? (
                      <div className="flex items-center gap-3 p-4 bg-muted rounded-xl border border-border">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-foreground">{record.attachmentName || `${record.property}_coi_template.pdf`}</p>
                          <p className="text-xs text-muted-foreground">Mapped example COI</p>
                        </div>
                        <button className="p-2 hover:bg-background rounded-lg transition-colors">
                          <X className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                    ) : (
                      <div className="p-6 border-2 border-dashed border-border rounded-xl text-center">
                        <Paperclip className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">No attachment available</p>
                        <button className="text-xs text-primary hover:underline mt-2">Add attachment</button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-8 bg-elevated-surface overflow-y-auto">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      Live Preview
                    </div>

                    <div className="bg-background border border-border rounded-xl p-6 space-y-4">
                      <div className="space-y-3 pb-4 border-b border-border">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">From</p>
                            <p className="text-sm text-foreground">Alturas Property Management</p>
                            <p className="text-xs text-muted-foreground">{selectedSender || 'Default Outlook account'}</p>
                          </div>
                          <span className="text-xs text-muted-foreground">Now</span>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground mb-1">To</p>
                          <p className="text-sm text-foreground">{record.email}</p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Subject</p>
                          <p className="text-sm text-foreground">{subject}</p>
                        </div>
                      </div>

                      <div className="prose prose-sm max-w-none">
                        <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                          {body}
                        </div>
                      </div>

                      {record.hasAttachment && (
                        <div className="pt-4 border-t border-border">
                          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                            <FileText className="w-5 h-5 text-primary" />
                            <div className="flex-1">
                              <p className="text-xs text-foreground">{record.attachmentName || `${record.property}_coi_template.pdf`}</p>
                              <p className="text-xs text-muted-foreground">Mapped example COI</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 space-y-2">
                      <p className="text-xs text-primary">Preview Note</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        This is how the email will appear in the recipient's inbox. You can edit the subject and body in the left panel.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-8 py-6 border-t border-border bg-elevated-surface flex items-center justify-between">
                <button
                  onClick={onClose}
                  className="px-6 py-3 border border-border hover:bg-muted text-foreground rounded-xl transition-colors"
                >
                  Close
                </button>
                <div className="flex gap-3">
                  <button className="px-6 py-3 border border-primary text-primary hover:bg-primary/10 rounded-xl transition-colors">
                    Save as Draft
                  </button>
                  <button className="px-6 py-3 bg-primary hover:bg-hover-blue text-primary-foreground rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center gap-2">
                    <Send className="w-5 h-5" />
                    Create in Outlook
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
