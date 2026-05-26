import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, FolderOpen, Plus, Search, Trash2, Wand2 } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { desktopApi } from '../lib/api';
import type { AppState, SiteProfile } from '../types';

interface SiteSetupProps {
  state: AppState;
  setState: (state: AppState) => void;
}

export function SiteSetup({ state, setState }: SiteSetupProps) {
  const siteOptions = Object.keys(state.sites);
  const [selectedSite, setSelectedSite] = useState(state.defaultSite || siteOptions[0] || '');
  const [siteName, setSiteName] = useState(state.defaultSite || '');
  const [sampleWorkbook, setSampleWorkbook] = useState('');
  const [templateFolder, setTemplateFolder] = useState(state.sites[state.defaultSite]?.template_folder || '');
  const [properties, setProperties] = useState<string[]>(Object.keys(state.sites[state.defaultSite]?.property_templates ?? {}));
  const [mapping, setMapping] = useState<Record<string, string>>(state.sites[state.defaultSite]?.property_templates ?? {});
  const [query, setQuery] = useState('');
  const [setDefault, setSetDefault] = useState(true);

  useEffect(() => {
    const site = selectedSite ? state.sites[selectedSite] : undefined;
    setSiteName(selectedSite || '');
    setTemplateFolder(site?.template_folder || '');
    setProperties(Object.keys(site?.property_templates ?? {}));
    setMapping(site?.property_templates ?? {});
    setSetDefault(!state.defaultSite || selectedSite === state.defaultSite);
  }, [selectedSite, state.defaultSite, state.sites]);

  const matchedCount = properties.filter((property) => mapping[property]).length;
  const progressPercent = properties.length ? Math.round((matchedCount / properties.length) * 100) : 0;

  const filteredProperties = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return properties;
    return properties.filter((property) => `${property} ${mapping[property] ?? ''}`.toLowerCase().includes(needle));
  }, [mapping, properties, query]);

  const chooseSampleWorkbook = async () => {
    try {
      const path = await desktopApi.chooseExcelFile('Select sample COI workbook');
      if (!path) return;
      const extracted = await desktopApi.extractProperties(path);
      setSampleWorkbook(path);
      setProperties(extracted);
      setMapping(Object.fromEntries(extracted.map((property) => [property, mapping[property] ?? ''])));
      toast.success(`Found ${extracted.length} properties.`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const chooseTemplateFolder = async () => {
    const path = await desktopApi.chooseFolder('Select folder containing example COI PDFs');
    if (path) setTemplateFolder(path);
  };

  const autoMatch = async () => {
    if (!templateFolder || properties.length === 0) {
      toast.warning('Choose a PDF folder and sample workbook first.');
      return;
    }
    try {
      const matches = await desktopApi.autoMatch(properties, templateFolder);
      setMapping((current) => ({ ...current, ...matches }));
      toast.success('Auto-match completed.');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const choosePdfForProperty = async (property: string) => {
    const path = await desktopApi.choosePdfFile(`Select example COI PDF for ${property}`, templateFolder);
    if (!path) return;
    const filename = path.split(/[\\/]/).pop() ?? path;
    setMapping((current) => ({ ...current, [property]: filename }));
  };

  const saveSite = async () => {
    if (!siteName.trim()) {
      toast.warning('Enter a site name.');
      return;
    }
    if (!templateFolder.trim()) {
      toast.warning('Choose the example COI PDF folder.');
      return;
    }
    if (properties.length === 0) {
      toast.warning('Upload a sample COI workbook to generate properties.');
      return;
    }
    const site: SiteProfile = {
      name: siteName.trim(),
      template_folder: templateFolder,
      property_templates: Object.fromEntries(properties.map((property) => [property, mapping[property] ?? ''])),
    };
    try {
      const nextState = await desktopApi.saveSite(site, setDefault);
      setState(nextState);
      setSelectedSite(site.name);
      toast.success(`${site.name} setup saved.`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const addSite = () => {
    setSelectedSite('');
    setSiteName('');
    setSampleWorkbook('');
    setTemplateFolder('');
    setProperties([]);
    setMapping({});
    setSetDefault(siteOptions.length === 0);
  };

  const deleteSite = async () => {
    if (!selectedSite) return;
    if (!window.confirm(`Delete ${selectedSite}? This removes its saved PDF mappings.`)) return;
    try {
      const nextState = await desktopApi.deleteSite(selectedSite);
      setState(nextState);
      setSelectedSite(nextState.defaultSite || Object.keys(nextState.sites)[0] || '');
      toast.success(`${selectedSite} deleted.`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="max-w-[1600px] mx-auto p-8 space-y-6">
        <div className="flex items-start justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl tracking-tight text-foreground">Site Setup</h1>
            <p className="text-muted-foreground">Configure property mappings and PDF examples for a site.</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedSite}
              onChange={(event) => setSelectedSite(event.target.value)}
              className="min-w-64 px-4 py-3 bg-input border border-border rounded-xl text-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
            >
              {siteOptions.length === 0 ? <option value="">No saved sites</option> : null}
              {siteOptions.map((site) => (
                <option key={site} value={site}>{site}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={addSite}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Site
            </button>
            <button
              type="button"
              onClick={deleteSite}
              disabled={!selectedSite}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-destructive/10 hover:bg-destructive/20 disabled:opacity-40 text-destructive transition-colors"
            >
              <Trash2 className="w-5 h-5" />
              Delete Site
            </button>
          </div>
        </div>

        <div className="grid grid-cols-[minmax(360px,0.9fr)_minmax(480px,1.1fr)] gap-6 h-[calc(100vh-200px)]">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-2xl p-8 space-y-6 overflow-hidden flex flex-col"
          >
            <div>
              <h2 className="text-2xl text-foreground mb-4">Configuration</h2>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-foreground">Site Name</label>
                  <input
                    type="text"
                    value={siteName}
                    onChange={(event) => setSiteName(event.target.value)}
                    placeholder="Colorado Springs"
                    className="w-full px-4 py-3 bg-input border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-foreground">Sample Workbook</label>
                  <button
                    onClick={chooseSampleWorkbook}
                    className="w-full border-2 border-dashed border-border rounded-xl p-6 hover:border-primary hover:bg-primary/5 transition-all group text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <FileText className="w-6 h-6 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-foreground truncate">{sampleWorkbook || 'Choose Excel file'}</p>
                        <p className="text-xs text-muted-foreground mt-1">Used once to discover property names</p>
                      </div>
                    </div>
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-foreground">Example COI PDF Folder</label>
                  <button
                    onClick={chooseTemplateFolder}
                    className="w-full border-2 border-dashed border-border rounded-xl p-6 hover:border-primary hover:bg-primary/5 transition-all group text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <FolderOpen className="w-6 h-6 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-foreground truncate">{templateFolder || 'Choose folder'}</p>
                        <p className="text-xs text-muted-foreground mt-1">The app will attach PDFs from this folder automatically</p>
                      </div>
                    </div>
                  </button>
                </div>

                <label className="flex items-center gap-3 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={setDefault}
                    onChange={(event) => setSetDefault(event.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Set this site as default
                </label>
              </div>
            </div>

            <div className="mt-auto pt-6 border-t border-border">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Mapping Completion</span>
                  <span className="text-foreground">{matchedCount} / {properties.length}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all duration-500 rounded-full" style={{ width: `${progressPercent}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">{progressPercent}% complete</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col"
          >
            <div className="p-8 pb-4 space-y-4 border-b border-border">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl text-foreground">Property Mapping</h2>
                <button
                  onClick={autoMatch}
                  className="px-4 py-2 bg-primary hover:bg-hover-blue text-primary-foreground rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-primary/20"
                >
                  <Wand2 className="w-4 h-4" />
                  Auto-Match
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search properties or files..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-input border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <table className="w-full table-fixed">
                <colgroup>
                  <col className="w-[24%]" />
                  <col className="w-[37%]" />
                  <col className="w-[21%]" />
                  <col className="w-[18%]" />
                </colgroup>
                <thead className="sticky top-0 bg-elevated-surface border-b border-border">
                  <tr>
                    <th className="px-3 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Property</th>
                    <th className="px-3 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">PDF File</th>
                    <th className="px-3 py-4 text-left text-xs text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="px-3 py-4 text-right text-xs text-muted-foreground uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredProperties.map((property) => {
                    const pdfFile = mapping[property];
                    return (
                      <tr key={property} className="hover:bg-muted/50 transition-colors">
                        <td className="px-3 py-4 min-w-0">
                          <span className="block text-sm text-foreground truncate" title={property}>{property}</span>
                        </td>
                        <td className="px-3 py-4 min-w-0">
                          {pdfFile ? (
                            <span className="block text-sm text-muted-foreground font-mono truncate" title={pdfFile}>{pdfFile}</span>
                          ) : (
                            <span className="text-sm text-muted-foreground italic">No file mapped</span>
                          )}
                        </td>
                        <td className="px-3 py-4">
                          {pdfFile ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-success/10 text-success text-xs">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Matched
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-warning/10 text-warning text-xs">
                              <AlertCircle className="w-3.5 h-3.5" />
                              Unmatched
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-4 text-right">
                          <button
                            onClick={() => choosePdfForProperty(property)}
                            title={`Choose PDF for ${property}`}
                            aria-label={`Choose PDF for ${property}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-lg transition-colors text-sm whitespace-nowrap"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            PDF
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-6 border-t border-border bg-elevated-surface">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {properties.length - matchedCount} properties need manual mapping
                </p>
                <button
                  onClick={saveSite}
                  className="px-6 py-2.5 bg-primary hover:bg-hover-blue text-primary-foreground rounded-xl transition-colors shadow-lg shadow-primary/20"
                >
                  Save Mappings
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
