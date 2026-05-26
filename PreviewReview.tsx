import { useMemo, useState } from 'react';
import { Building2, Download, Mail, Pencil, Repeat, Trash2, TrendingUp, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { desktopApi } from '../lib/api';
import type { AnalyticsEntity, AnalyticsSummary, AppState, CoiType } from '../types';

interface AnalyticsProps {
  summary: AnalyticsSummary;
  entities: AnalyticsEntity[];
  onStateChange: (state: AppState) => void;
  onExport: () => void;
}

type TypeFilter = 'all' | CoiType;

export function Analytics({ summary, entities, onStateChange, onExport }: AnalyticsProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [siteFilter, setSiteFilter] = useState('all');
  const [propertyFilter, setPropertyFilter] = useState('all');

  const sites = useMemo(() => Array.from(new Set(entities.map((entity) => entity.site))).sort(), [entities]);
  const properties = useMemo(
    () => Array.from(new Set(entities.flatMap((entity) => entity.properties))).sort(),
    [entities],
  );

  const filteredEntities = useMemo(() => {
    return entities.filter((entity) => {
      const matchesType = typeFilter === 'all' || entity.coiType === typeFilter;
      const matchesSite = siteFilter === 'all' || entity.site === siteFilter;
      const matchesProperty = propertyFilter === 'all' || entity.properties.includes(propertyFilter);
      return matchesType && matchesSite && matchesProperty;
    });
  }, [entities, propertyFilter, siteFilter, typeFilter]);

  const filteredSummary = useMemo(() => {
    const contacted = filteredEntities.filter((entity) => entity.timesContacted > 0);
    const attempts = filteredEntities.reduce((total, entity) => total + entity.timesContacted, 0);
    return {
      attempts,
      unique: filteredEntities.length,
      repeat: filteredEntities.filter((entity) => entity.unresolvedAfterContact > 0).length,
      average: contacted.length ? attempts / contacted.length : 0,
    };
  }, [filteredEntities]);

  const cards = [
    { label: 'Total Contact Attempts', value: filteredSummary.attempts, icon: Mail, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Unique Tenants/Vendors', value: filteredSummary.unique, icon: Users, color: 'text-success', bg: 'bg-success/10' },
    { label: 'Repeat Non-Compliant', value: filteredSummary.repeat, icon: Repeat, color: 'text-warning', bg: 'bg-warning/10' },
    { label: 'Average Attempts', value: filteredSummary.average.toFixed(1), icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10' },
  ];

  const editEntity = async (entity: AnalyticsEntity) => {
    const contacted = window.prompt('Times contacted', String(entity.timesContacted));
    if (contacted === null) return;
    const appeared = window.prompt('Times appeared while due', String(entity.timesAppearedDue));
    if (appeared === null) return;
    const open = window.prompt('Still open after contact', String(entity.unresolvedAfterContact));
    if (open === null) return;
    try {
      const nextState = await desktopApi.updateAnalyticsEntity(entity.key, {
        timesContacted: Number(contacted),
        timesAppearedDue: Number(appeared),
        unresolvedAfterContact: Number(open),
      });
      onStateChange(nextState);
      toast.success('Analytics counter updated.');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const removeEntity = async (entity: AnalyticsEntity) => {
    if (!window.confirm(`Remove analytics history for ${entity.name}?`)) return;
    try {
      const nextState = await desktopApi.removeAnalyticsEntity(entity.key);
      onStateChange(nextState);
      toast.success('Analytics record removed.');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const clearAnalytics = async () => {
    if (!window.confirm('Clear all analytics history? This cannot be undone.')) return;
    try {
      const nextState = await desktopApi.clearAnalytics();
      onStateChange(nextState);
      toast.success('Analytics cleared.');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="max-w-[1600px] mx-auto p-8 space-y-6">
        <div className="flex items-start justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl tracking-tight text-foreground">Analytics</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={clearAnalytics}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors"
            >
              <Trash2 className="w-5 h-5" />
              Clear
            </button>
            <button
              onClick={onExport}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-hover-blue text-primary-foreground transition-colors shadow-lg shadow-primary/20"
            >
              <Download className="w-5 h-5" />
              Export Excel
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="bg-card border border-border rounded-2xl p-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">{card.label}</p>
                    <p className="text-3xl text-foreground">{card.value}</p>
                  </div>
                  <div className={`p-4 rounded-xl ${card.bg}`}>
                    <Icon className={`w-8 h-8 ${card.color}`} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl bg-muted p-1">
              {(['all', 'tenant', 'vendor'] as TypeFilter[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
                    typeFilter === type ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <select
              value={siteFilter}
              onChange={(event) => setSiteFilter(event.target.value)}
              className="px-4 py-2 bg-input border border-border rounded-xl text-sm text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
            >
              <option value="all">All sites</option>
              {sites.map((site) => (
                <option key={site} value={site}>{site}</option>
              ))}
            </select>

            <select
              value={propertyFilter}
              onChange={(event) => setPropertyFilter(event.target.value)}
              className="px-4 py-2 bg-input border border-border rounded-xl text-sm text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
            >
              <option value="all">All properties</option>
              {properties.map((property) => (
                <option key={property} value={property}>{property}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-[0.7fr_1.3fr] gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-xl text-foreground">Attempts by Site</h2>
            {summary.bySite.length === 0 ? (
              <p className="text-sm text-muted-foreground">No site analytics yet.</p>
            ) : (
              summary.bySite.map((site) => (
                <div key={site.site} className="space-y-2 rounded-xl bg-muted/40 border border-border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-foreground truncate">{site.site}</span>
                    </div>
                    <span className="text-sm text-primary">{site.attempts}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{site.unresolved} repeat unresolved record(s)</p>
                </div>
              ))
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-border">
              <h2 className="text-xl text-foreground">Tenant/Vendor Tracking</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-elevated-surface border-b border-border">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Site</th>
                    <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Property</th>
                    <th className="px-6 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-right text-xs text-muted-foreground uppercase tracking-wider">Appeared</th>
                    <th className="px-6 py-4 text-right text-xs text-muted-foreground uppercase tracking-wider">Contacted</th>
                    <th className="px-6 py-4 text-right text-xs text-muted-foreground uppercase tracking-wider">Still Open</th>
                    <th className="px-6 py-4 text-right text-xs text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredEntities.map((entity) => (
                    <tr key={entity.key} className="hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm text-foreground">{entity.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{entity.email || 'No email'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{entity.site}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{entity.properties.join(', ')}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground capitalize">{entity.coiType}</td>
                      <td className="px-6 py-4 text-right text-sm text-foreground">{entity.timesAppearedDue}</td>
                      <td className="px-6 py-4 text-right text-sm text-primary">{entity.timesContacted}</td>
                      <td className="px-6 py-4 text-right text-sm text-warning">{entity.unresolvedAfterContact}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => editEntity(entity)}
                            className="p-2 rounded-lg bg-muted hover:bg-muted/80 text-foreground transition-colors"
                            aria-label={`Edit analytics for ${entity.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => removeEntity(entity)}
                            className="p-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors"
                            aria-label={`Remove analytics for ${entity.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredEntities.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                        Analytics will populate after you create Outlook drafts.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
