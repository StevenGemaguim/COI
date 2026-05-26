import { useEffect, useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { desktopApi } from '../lib/api';
import type { AppState, EmailTemplate } from '../types';

interface EmailTemplatesProps {
  templates: EmailTemplate[];
  onStateChange: (state: AppState) => void;
}

export function EmailTemplates({ templates, onStateChange }: EmailTemplatesProps) {
  const [drafts, setDrafts] = useState<EmailTemplate[]>(templates);
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? '');

  useEffect(() => {
    setDrafts(templates);
    setSelectedId((current) => (templates.some((template) => template.id === current) ? current : templates[0]?.id ?? ''));
  }, [templates]);

  const selectedTemplate = useMemo(
    () => drafts.find((template) => template.id === selectedId) ?? drafts[0],
    [drafts, selectedId],
  );

  const updateTemplate = (changes: Partial<EmailTemplate>) => {
    if (!selectedTemplate) return;
    setDrafts((current) =>
      current.map((template) => (template.id === selectedTemplate.id ? { ...template, ...changes } : template)),
    );
  };

  const saveTemplates = async () => {
    try {
      const nextState = await desktopApi.saveEmailTemplates(drafts);
      onStateChange(nextState);
      toast.success('Email templates saved.');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="max-w-[1500px] mx-auto p-8 space-y-6">
        <div className="flex items-start justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl tracking-tight text-foreground">Email Template</h1>
          </div>
          <button
            onClick={saveTemplates}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-hover-blue text-primary-foreground transition-colors shadow-lg shadow-primary/20"
          >
            <Save className="w-5 h-5" />
            Save
          </button>
        </div>

        <div className="grid grid-cols-[360px_1fr] gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-2xl overflow-hidden"
          >
            <div className="p-5 border-b border-border">
              <h2 className="text-xl text-foreground">Templates</h2>
            </div>
            <div className="divide-y divide-border">
              {drafts.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedId(template.id)}
                  className={`w-full p-5 text-left transition-colors ${
                    selectedId === template.id ? 'bg-primary/10 text-foreground' : 'hover:bg-muted/50 text-muted-foreground'
                  }`}
                >
                  <p className="text-sm text-foreground">{template.name}</p>
                  <p className="text-xs capitalize mt-1">{template.coiType} - {template.condition}</p>
                </button>
              ))}
            </div>
          </motion.div>

          {selectedTemplate && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-card border border-border rounded-2xl p-8 space-y-5"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-foreground">Template name</label>
                  <input
                    value={selectedTemplate.name}
                    onChange={(event) => updateTemplate({ name: event.target.value })}
                    className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-foreground">Timeline / condition</label>
                  <input
                    value={selectedTemplate.timeline}
                    onChange={(event) => updateTemplate({ timeline: event.target.value })}
                    className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-foreground">Email title template</label>
                <input
                  value={selectedTemplate.subject}
                  onChange={(event) => updateTemplate({ subject: event.target.value })}
                  className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground font-mono text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-foreground">Email body template</label>
                <textarea
                  value={selectedTemplate.body}
                  onChange={(event) => updateTemplate({ body: event.target.value })}
                  rows={18}
                  className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground font-mono text-sm leading-relaxed resize-none focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <p className="text-sm text-muted-foreground">
                  Available fields: {'{name}'}, {'{property_name}'}, {'{expiry_date}'}, {'{due_phrase}'}, {'{agreement_type}'}, {'{property_list}'}.
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
