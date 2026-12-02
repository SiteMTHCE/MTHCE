import {useState, useEffect} from 'react';
import {
  LayoutDashboard,
  Building2,
  UserCheck,
  Wrench,
  FolderKanban,
  Home,
  Image as ImageIcon,
  Phone,
  Search,
  Settings,
  LogOut,
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Download,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import type {ProjectEntry, ServiceEntry, SiteData} from '../types/site';
import {
  fetchAdminSession,
  adminLogin,
  adminLogout,
  saveSiteContentToGitHub,
  type AdminSessionStatus,
} from '../lib/contentApi';
import {
  LocalizedInput,
  LocalizedTextarea,
  ImageUploadField,
} from '../components/admin/AdminHelpers';

type AdminTab =
  | 'dashboard'
  | 'company'
  | 'chairman'
  | 'services'
  | 'projects'
  | 'homepage'
  | 'media'
  | 'contact'
  | 'seo'
  | 'settings';

const SIDEBAR_ITEMS: Array<{id: AdminTab; label: string; icon: typeof LayoutDashboard}> = [
  {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
  {id: 'company', label: 'Company Info', icon: Building2},
  {id: 'chairman', label: 'Chairman Profile', icon: UserCheck},
  {id: 'services', label: 'Services', icon: Wrench},
  {id: 'projects', label: 'Projects', icon: FolderKanban},
  {id: 'homepage', label: 'Homepage Layout', icon: Home},
  {id: 'media', label: 'Media Assets', icon: ImageIcon},
  {id: 'contact', label: 'Contact & WhatsApp', icon: Phone},
  {id: 'seo', label: 'SEO & Language', icon: Search},
  {id: 'settings', label: 'Site Settings', icon: Settings},
];

export function AdminPage({
  siteData,
  onSiteDataChange,
  onNavigate,
}: {
  siteData: SiteData;
  onSiteDataChange: (updated: SiteData) => void;
  onNavigate: (path: string) => void;
}) {
  const [session, setSession] = useState<AdminSessionStatus | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [draft, setDraft] = useState<SiteData>(siteData);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{
    type: 'success' | 'error';
    message: string;
    commitSha?: string;
    commitUrl?: string;
    deploymentNotice?: string;
  } | null>(null);

  useEffect(() => {
    setDraft(siteData);
  }, [siteData]);

  useEffect(() => {
    fetchAdminSession().then(setSession);
  }, []);

  const updateDraft = (updater: (prev: SiteData) => SiteData) => {
    setDraft((prev) => {
      const next = updater(prev);
      setHasUnsavedChanges(true);
      setSaveNotice(null);
      return next;
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    const res = await adminLogin(password);
    setLoggingIn(false);
    if (!res.ok) {
      setLoginError(res.error || 'Authentication failed.');
      return;
    }
    setPassword('');
    const nextSession = await fetchAdminSession();
    setSession(nextSession);
  };

  const handleLogout = async () => {
    await adminLogout();
    const nextSession = await fetchAdminSession();
    setSession(nextSession);
  };

  const handleSaveToGitHub = async () => {
    setSaving(true);
    setSaveNotice(null);
    const result = await saveSiteContentToGitHub(draft, commitMessage);
    setSaving(false);

    if (!result.ok) {
      setSaveNotice({
        type: 'error',
        message: result.error || 'Could not commit changes to GitHub.',
      });
      return;
    }

    const committedData: SiteData = {
      ...draft,
      updatedAt: result.updatedAt || new Date().toISOString(),
    };
    setDraft(committedData);
    onSiteDataChange(committedData);
    setHasUnsavedChanges(false);
    setCommitMessage('');
    setSaveNotice({
      type: 'success',
      message: 'Content saved and committed to GitHub.',
      commitSha: result.commitSha,
      commitUrl: result.commitUrl,
      deploymentNotice: result.deploymentNotice,
    });
  };

  const handleExportBackupJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'site-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  /* Loading session state */
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] p-6">
        <div className="flex items-center gap-3 text-sm font-semibold text-[#101D3B]">
          <Loader2 className="h-5 w-5 animate-spin text-[#C6A449]" />
          <span>Verifying Admin Session...</span>
        </div>
      </div>
    );
  }

  /* Login Gate */
  if (!session.authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#101D3B] px-4 py-12">
        <div className="w-full max-w-md border border-white/15 bg-white p-8 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#101D3B]/10 pb-5">
            <img
              src={draft.settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
              alt="MTH Construction & Erection"
              className="h-12 w-auto object-contain"
            />
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#C6A449]">
              <Lock className="h-3.5 w-3.5" />
              <span>Admin CMS</span>
            </span>
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold text-[#101D3B]">
            Administrator Sign In
          </h1>
          <p className="mt-2 text-sm text-[#525B68]">
            Manage company profile, services, project gallery, images, and bilingual SEO stored on GitHub.
          </p>

          {/* Runtime Diagnostics */}
          <div className="mt-5 space-y-2 border border-[#101D3B]/10 bg-[#F5F6F8] p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#525B68]">Cloudflare Pages Functions</span>
              <span className={session.functionsAvailable ? 'font-bold text-emerald-700' : 'font-bold text-amber-700'}>
                {session.functionsAvailable ? 'Active' : 'Static Preview Mode'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#525B68]">Admin Auth Secrets</span>
              <span className={session.authSecretsConfigured ? 'font-bold text-emerald-700' : 'font-bold text-amber-700'}>
                {session.authSecretsConfigured ? 'Configured' : 'Missing Secrets'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#525B68]">GitHub Repository Sync</span>
              <span className={session.githubConfigured ? 'font-bold text-emerald-700' : 'font-bold text-amber-700'}>
                {session.githubConfigured ? session.githubRepo : 'Not Configured'}
              </span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {loginError && (
              <div className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800">
                {loginError}
              </div>
            )}

            <div>
              <label htmlFor="admin-pw" className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                Administrator Password
              </label>
              <input
                id="admin-pw"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter ADMIN_PASSWORD"
                className="mt-1.5 w-full border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:border-[#C6A449] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 bg-[#101D3B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C6A449] hover:text-[#101D3B] disabled:opacity-50"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loggingIn ? 'Authenticating...' : 'Sign In to Admin Panel'}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-[#101D3B]/10 pt-4 text-center">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525B68] hover:text-[#101D3B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Public Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* Helper mutators */
  const moveService = (idx: number, dir: -1 | 1) => {
    updateDraft((prev) => {
      const sorted = [...prev.services].sort((a, b) => a.order - b.order);
      const target = idx + dir;
      if (target < 0 || target >= sorted.length) return prev;
      [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
      return {
        ...prev,
        services: sorted.map((s, i) => ({...s, order: i + 1})),
      };
    });
  };

  const addService = () => {
    const newItem: ServiceEntry = {
      id: `service-${Date.now()}`,
      order: draft.services.length + 1,
      published: true,
      image: '/images/services/building-construction.jpg',
      title: {en: 'New Engineering Service', bn: 'নতুন প্রকৌশল সেবা'},
      shortDescription: {en: 'Short description for service card.', bn: 'সংক্ষিপ্ত বিবরণ।'},
      fullDescription: {en: 'Full technical scope description.', bn: 'বিস্তারিত কারিগরি বিবরণ।'},
      highlights: {en: ['Engineering quality control'], bn: ['প্রকৌশলগত মান নিয়ন্ত্রণ']},
    };
    updateDraft((prev) => ({...prev, services: [...prev.services, newItem]}));
  };

  const addProject = () => {
    const newProj: ProjectEntry = {
      id: `project-${Date.now()}`,
      order: draft.projects.length + 1,
      published: true,
      featured: false,
      isIllustrative: false,
      category: {en: 'Civil Construction', bn: 'সিভিল নির্মাণ'},
      title: {en: 'New MTH Project', bn: 'নতুন এমটিএইচ প্রকল্প'},
      shortDescription: {en: 'Brief summary of project scope.', bn: 'প্রকল্পের সংক্ষিপ্ত বিবরণ।'},
      fullDescription: {en: 'Complete structural details and engineering execution.', bn: 'বিস্তারিত নির্মাণ বিবরণ।'},
      location: {en: 'Chattogram, Bangladesh', bn: 'চট্টগ্রাম, বাংলাদেশ'},
      dateLabel: {en: '2025', bn: '২০২৫'},
      images: ['/images/projects/illustrative-steel-erection.jpg'],
      scopeTags: {en: ['Civil Works'], bn: ['সিভিল কাজ']},
    };
    updateDraft((prev) => ({...prev, projects: [...prev.projects, newProj]}));
  };

  const sortedServices = [...draft.services].sort((a, b) => a.order - b.order);
  const sortedProjects = [...draft.projects].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#222831]">
      {/* Top Admin Control Bar */}
      <header className="sticky top-0 z-30 border-b border-[#101D3B]/12 bg-white px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={draft.settings.logoUrl || '/assets/aistudio/MTH_Logo_005f69c5.jpg'}
              alt="MTH Logo"
              className="h-9 w-auto object-contain"
            />
            <div>
              <div className="font-display text-sm font-bold text-[#101D3B]">
                MTH Content Management System
              </div>
              <div className="font-mono text-[11px] text-[#525B68]">
                {session.githubConfigured
                  ? `GitHub: ${session.githubRepo} (${session.githubBranch})`
                  : 'GitHub not connected'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasUnsavedChanges && (
              <span className="font-mono text-xs font-semibold text-amber-700">
                Unsaved Edits
              </span>
            )}

            <input
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Optional commit note..."
              className="hidden w-48 border border-[#101D3B]/15 bg-[#F5F6F8] px-3 py-1.5 text-xs focus:border-[#C6A449] focus:bg-white focus:outline-none md:block"
            />

            <button
              type="button"
              onClick={handleSaveToGitHub}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-[#101D3B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#C6A449] hover:text-[#101D3B] disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>{saving ? 'Committing to GitHub...' : 'Save & Publish'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportBackupJson}
              title="Download site-data.json backup"
              className="inline-flex items-center gap-1.5 border border-[#101D3B]/15 bg-white px-3 py-2 text-xs font-semibold text-[#101D3B] hover:border-[#C6A449]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Backup JSON</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="border border-[#101D3B]/15 bg-white px-3 py-2 text-xs font-semibold text-[#101D3B] hover:border-[#C6A449]"
            >
              View Site
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Save / Commit Confirmation or Error Banner */}
        {saveNotice && (
          <div
            className={`mt-3 flex flex-wrap items-center justify-between gap-3 border px-4 py-3 text-xs ${
              saveNotice.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-300 bg-red-50 text-red-900'
            }`}
          >
            <div className="flex items-start gap-2">
              {saveNotice.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              )}
              <div>
                <span className="font-bold">{saveNotice.message}</span>
                {saveNotice.deploymentNotice && (
                  <p className="mt-0.5 text-[#222831]">{saveNotice.deploymentNotice}</p>
                )}
              </div>
            </div>
            {saveNotice.commitUrl && (
              <a
                href={saveNotice.commitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono font-semibold text-[#101D3B] underline"
              >
                <span>Commit {saveNotice.commitSha?.slice(0, 7)}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 lg:grid-cols-12 lg:px-6">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="border border-[#101D3B]/10 bg-white p-2">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#101D3B] text-white'
                      : 'text-[#525B68] hover:bg-[#F5F6F8] hover:text-[#101D3B]'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-[#C6A449]' : 'text-[#525B68]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Panel */}
        <main className="border border-[#101D3B]/10 bg-white p-6 sm:p-8 lg:col-span-9">
          {/* A. Dashboard */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#101D3B]">
                  Website Overview &amp; Repository Status
                </h1>
                <p className="mt-1 text-sm text-[#525B68]">
                  Manage live content stored in <code className="font-mono text-xs">content/site-data.json</code>.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="border border-[#101D3B]/12 bg-[#F5F6F8] p-5">
                  <div className="font-mono text-xs uppercase text-[#525B68]">Published Services</div>
                  <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#101D3B]">
                    {draft.services.filter((s) => s.published).length} / {draft.services.length}
                  </div>
                </div>

                <div className="border border-[#101D3B]/12 bg-[#F5F6F8] p-5">
                  <div className="font-mono text-xs uppercase text-[#525B68]">Published Projects</div>
                  <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#101D3B]">
                    {draft.projects.filter((p) => p.published).length} / {draft.projects.length}
                  </div>
                </div>

                <div className="border border-[#101D3B]/12 bg-[#F5F6F8] p-5">
                  <div className="font-mono text-xs uppercase text-[#525B68]">Establishment Year</div>
                  <div className="mt-2 font-display text-2xl font-bold text-[#101D3B]">
                    {draft.company.establishmentYear.trim() || 'Hidden (Unset)'}
                  </div>
                </div>
              </div>

              <div className="border border-[#101D3B]/10 bg-[#F5F6F8] p-5 text-sm">
                <h2 className="font-display text-base font-bold text-[#101D3B]">Quick Actions</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('company')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Edit Company &amp; Year
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Manage Services
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Replace Illustrative Photos
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('contact')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Update WhatsApp Config
                  </button>
                </div>
                <p className="mt-4 font-mono text-xs text-[#525B68]">
                  Last Content Update: {draft.updatedAt}
                </p>
              </div>
            </div>
          )}

          {/* B. Company Information */}
          {activeTab === 'company' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#101D3B]">Company Information</h2>

              <LocalizedInput
                label="Company Name"
                value={draft.company.name}
                onChange={(name) => updateDraft((p) => ({...p, company: {...p.company, name}}))}
              />
              <LocalizedInput
                label="Tagline"
                value={draft.company.tagline}
                onChange={(tagline) => updateDraft((p) => ({...p, company: {...p.company, tagline}}))}
              />

              <div className="border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                  Establishment Year (Hidden Publicly Until Configured)
                </label>
                <input
                  type="text"
                  value={draft.company.establishmentYear}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      company: {...p.company, establishmentYear: e.target.value},
                    }))
                  }
                  placeholder="Leave blank to hide on public website (e.g. 2019)"
                  className="mt-1.5 w-full max-w-xs border border-[#101D3B]/20 bg-white px-3 py-2 text-sm focus:border-[#C6A449] focus:outline-none"
                />
              </div>

              <LocalizedInput
                label="About Headline"
                value={draft.company.aboutTitle}
                onChange={(aboutTitle) => updateDraft((p) => ({...p, company: {...p.company, aboutTitle}}))}
              />
              <LocalizedTextarea
                label="About Description"
                value={draft.company.aboutDescription}
                onChange={(aboutDescription) =>
                  updateDraft((p) => ({...p, company: {...p.company, aboutDescription}}))
                }
              />
              <LocalizedTextarea
                label="Company History (Provisional)"
                value={draft.company.companyHistory}
                onChange={(companyHistory) =>
                  updateDraft((p) => ({...p, company: {...p.company, companyHistory}}))
                }
              />
              <LocalizedTextarea
                label="Mission"
                value={draft.company.mission}
                onChange={(mission) => updateDraft((p) => ({...p, company: {...p.company, mission}}))}
              />
              <LocalizedTextarea
                label="Vision"
                value={draft.company.vision}
                onChange={(vision) => updateDraft((p) => ({...p, company: {...p.company, vision}}))}
              />

              <div className="border-t border-[#101D3B]/10 pt-5">
                <h3 className="font-display text-base font-bold text-[#101D3B]">
                  Core Value Pillars (Why Choose MTH)
                </h3>
                <div className="mt-3 space-y-4">
                  {draft.whyChoosePillars.map((pillar, idx) => (
                    <div key={pillar.id} className="space-y-3 border border-[#101D3B]/12 p-4">
                      <LocalizedInput
                        label={`Pillar 0${idx + 1} Title`}
                        value={pillar.title}
                        onChange={(title) =>
                          updateDraft((p) => ({
                            ...p,
                            whyChoosePillars: p.whyChoosePillars.map((item) =>
                              item.id === pillar.id ? {...item, title} : item,
                            ),
                          }))
                        }
                      />
                      <LocalizedTextarea
                        label={`Pillar 0${idx + 1} Description`}
                        rows={2}
                        value={pillar.description}
                        onChange={(description) =>
                          updateDraft((p) => ({
                            ...p,
                            whyChoosePillars: p.whyChoosePillars.map((item) =>
                              item.id === pillar.id ? {...item, description} : item,
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* C. Chairman Profile */}
          {activeTab === 'chairman' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#101D3B]">Chairman Profile</h2>

              <ImageUploadField
                label="Chairman Portrait"
                imageUrl={draft.chairman.image}
                uploadLabel="chairman-portrait"
                onChangeUrl={(image) =>
                  updateDraft((p) => ({...p, chairman: {...p.chairman, image}}))
                }
              />

              <LocalizedInput
                label="Chairman Name"
                value={draft.chairman.name}
                onChange={(name) => updateDraft((p) => ({...p, chairman: {...p.chairman, name}}))}
              />
              <LocalizedInput
                label="Designation"
                value={draft.chairman.designation}
                onChange={(designation) =>
                  updateDraft((p) => ({...p, chairman: {...p.chairman, designation}}))
                }
              />
              <LocalizedInput
                label="Academic & Professional Qualification"
                value={draft.chairman.qualification}
                onChange={(qualification) =>
                  updateDraft((p) => ({...p, chairman: {...p.chairman, qualification}}))
                }
              />
              <LocalizedTextarea
                label="Biography"
                rows={4}
                value={draft.chairman.biography}
                onChange={(biography) =>
                  updateDraft((p) => ({...p, chairman: {...p.chairman, biography}}))
                }
              />

              <div className="border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                  Chairman Direct Contact Number
                </label>
                <input
                  type="text"
                  value={draft.chairman.phone}
                  onChange={(e) =>
                    updateDraft((p) => ({...p, chairman: {...p.chairman, phone: e.target.value}}))
                  }
                  className="mt-1.5 w-full max-w-sm border border-[#101D3B]/20 bg-white px-3 py-2 text-sm focus:border-[#C6A449] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* D. Services Management */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#101D3B]">
                    Services Management ({sortedServices.length})
                  </h2>
                  <p className="text-xs text-[#525B68]">
                    Add, reorder, publish/unpublish, or replace service imagery.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addService}
                  className="inline-flex items-center gap-1.5 bg-[#101D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Service</span>
                </button>
              </div>

              <div className="space-y-6">
                {sortedServices.map((srv, idx) => (
                  <div key={srv.id} className="space-y-4 border border-[#101D3B]/15 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101D3B]/10 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="bg-[#101D3B] px-2.5 py-1 font-mono text-xs font-bold text-[#C6A449]">
                          #{idx + 1}
                        </span>
                        <span className="font-display text-base font-bold text-[#101D3B]">
                          {srv.title.en}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                          <input
                            type="checkbox"
                            checked={srv.published}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                services: p.services.map((s) =>
                                  s.id === srv.id ? {...s, published: e.target.checked} : s,
                                ),
                              }))
                            }
                          />
                          <span>Published</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => moveService(idx, -1)}
                          disabled={idx === 0}
                          className="border border-[#101D3B]/15 p-1.5 disabled:opacity-30"
                          aria-label="Move service up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveService(idx, 1)}
                          disabled={idx === sortedServices.length - 1}
                          className="border border-[#101D3B]/15 p-1.5 disabled:opacity-30"
                          aria-label="Move service down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              services: p.services.filter((s) => s.id !== srv.id),
                            }))
                          }
                          className="border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                          aria-label="Delete service"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <ImageUploadField
                      label="Service Photo"
                      imageUrl={srv.image}
                      uploadLabel={`service-${srv.id}`}
                      onChangeUrl={(image) =>
                        updateDraft((p) => ({
                          ...p,
                          services: p.services.map((s) =>
                            s.id === srv.id ? {...s, image} : s,
                          ),
                        }))
                      }
                    />

                    <LocalizedInput
                      label="Service Title"
                      value={srv.title}
                      onChange={(title) =>
                        updateDraft((p) => ({
                          ...p,
                          services: p.services.map((s) =>
                            s.id === srv.id ? {...s, title} : s,
                          ),
                        }))
                      }
                    />
                    <LocalizedTextarea
                      label="Card Short Description"
                      rows={2}
                      value={srv.shortDescription}
                      onChange={(shortDescription) =>
                        updateDraft((p) => ({
                          ...p,
                          services: p.services.map((s) =>
                            s.id === srv.id ? {...s, shortDescription} : s,
                          ),
                        }))
                      }
                    />
                    <LocalizedTextarea
                      label="Modal Full Description"
                      rows={2}
                      value={srv.fullDescription}
                      onChange={(fullDescription) =>
                        updateDraft((p) => ({
                          ...p,
                          services: p.services.map((s) =>
                            s.id === srv.id ? {...s, fullDescription} : s,
                          ),
                        }))
                      }
                    />
                    <div className="grid grid-cols-1 gap-4 border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#101D3B]">
                          Key Highlights (EN — one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={srv.highlights.en.join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value
                              .split('\n')
                              .map((l) => l.trim())
                              .filter(Boolean);
                            updateDraft((p) => ({
                              ...p,
                              services: p.services.map((s) =>
                                s.id === srv.id
                                  ? {...s, highlights: {...s.highlights, en: lines}}
                                  : s,
                              ),
                            }));
                          }}
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-xs focus:border-[#C6A449] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#101D3B]">
                          Key Highlights (BN — প্রতি লাইনে একটি)
                        </label>
                        <textarea
                          rows={3}
                          value={srv.highlights.bn.join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value
                              .split('\n')
                              .map((l) => l.trim())
                              .filter(Boolean);
                            updateDraft((p) => ({
                              ...p,
                              services: p.services.map((s) =>
                                s.id === srv.id
                                  ? {...s, highlights: {...s.highlights, bn: lines}}
                                  : s,
                              ),
                            }));
                          }}
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-xs focus:border-[#C6A449] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* E. Projects Management */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#101D3B]">
                    Projects &amp; Gallery Management ({sortedProjects.length})
                  </h2>
                  <p className="text-xs text-[#525B68]">
                    Toggle &ldquo;Illustrative Stock Imagery&rdquo; off once you upload real MTH project site photography.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addProject}
                  className="inline-flex items-center gap-1.5 bg-[#101D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="space-y-6">
                {sortedProjects.map((proj) => (
                  <div key={proj.id} className="space-y-4 border border-[#101D3B]/15 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101D3B]/10 pb-3">
                      <span className="font-display text-base font-bold text-[#101D3B]">
                        {proj.title.en}
                      </span>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                        <label className="inline-flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={proj.published}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === proj.id ? {...item, published: e.target.checked} : item,
                                ),
                              }))
                            }
                          />
                          <span>Published</span>
                        </label>

                        <label className="inline-flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={proj.featured}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === proj.id ? {...item, featured: e.target.checked} : item,
                                ),
                              }))
                            }
                          />
                          <span>Featured</span>
                        </label>

                        <label className="inline-flex items-center gap-1.5 text-amber-800">
                          <input
                            type="checkbox"
                            checked={proj.isIllustrative}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === proj.id
                                    ? {...item, isIllustrative: e.target.checked}
                                    : item,
                                ),
                              }))
                            }
                          />
                          <span>Illustrative Stock</span>
                        </label>

                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              projects: p.projects.filter((item) => item.id !== proj.id),
                            }))
                          }
                          className="border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                          aria-label="Delete project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <LocalizedInput
                      label="Project Title"
                      value={proj.title}
                      onChange={(title) =>
                        updateDraft((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id ? {...item, title} : item,
                          ),
                        }))
                      }
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <LocalizedInput
                        label="Category"
                        value={proj.category}
                        onChange={(category) =>
                          updateDraft((p) => ({
                            ...p,
                            projects: p.projects.map((item) =>
                              item.id === proj.id ? {...item, category} : item,
                            ),
                          }))
                        }
                      />
                      <LocalizedInput
                        label="Location"
                        value={proj.location}
                        onChange={(location) =>
                          updateDraft((p) => ({
                            ...p,
                            projects: p.projects.map((item) =>
                              item.id === proj.id ? {...item, location} : item,
                            ),
                          }))
                        }
                      />
                    </div>
                    <LocalizedInput
                      label="Date / Status Label"
                      value={proj.dateLabel}
                      onChange={(dateLabel) =>
                        updateDraft((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id ? {...item, dateLabel} : item,
                          ),
                        }))
                      }
                    />
                    <LocalizedTextarea
                      label="Short Summary"
                      rows={2}
                      value={proj.shortDescription}
                      onChange={(shortDescription) =>
                        updateDraft((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id ? {...item, shortDescription} : item,
                          ),
                        }))
                      }
                    />
                    <LocalizedTextarea
                      label="Full Project Description"
                      rows={3}
                      value={proj.fullDescription}
                      onChange={(fullDescription) =>
                        updateDraft((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id ? {...item, fullDescription} : item,
                          ),
                        }))
                      }
                    />

                    <div className="grid grid-cols-1 gap-4 border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#101D3B]">
                          Scope Tags (EN — comma separated)
                        </label>
                        <input
                          type="text"
                          value={proj.scopeTags.en.join(', ')}
                          onChange={(e) => {
                            const tags = e.target.value
                              .split(',')
                              .map((t) => t.trim())
                              .filter(Boolean);
                            updateDraft((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === proj.id
                                  ? {...item, scopeTags: {...item.scopeTags, en: tags}}
                                  : item,
                              ),
                            }));
                          }}
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-xs focus:border-[#C6A449] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#101D3B]">
                          Scope Tags (BN — কমা দিয়ে আলাদা করুন)
                        </label>
                        <input
                          type="text"
                          value={proj.scopeTags.bn.join(', ')}
                          onChange={(e) => {
                            const tags = e.target.value
                              .split(',')
                              .map((t) => t.trim())
                              .filter(Boolean);
                            updateDraft((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === proj.id
                                  ? {...item, scopeTags: {...item.scopeTags, bn: tags}}
                                  : item,
                              ),
                            }));
                          }}
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-xs focus:border-[#C6A449] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Multi-Image Gallery Manager */}
                    <div className="space-y-3 border-t border-[#101D3B]/10 pt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                          Gallery Images ({proj.images.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === proj.id
                                  ? {...item, images: [...item.images, '']}
                                  : item,
                              ),
                            }))
                          }
                          className="inline-flex items-center gap-1 border border-[#101D3B]/20 px-2.5 py-1 text-xs font-semibold hover:border-[#C6A449]"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add Image Slot</span>
                        </button>
                      </div>

                      {proj.images.map((imgUrl, imgIdx) => (
                        <ImageUploadField
                          key={`${proj.id}-img-${imgIdx}`}
                          label={`Image #${imgIdx + 1}`}
                          imageUrl={imgUrl}
                          uploadLabel={`project-${proj.id}-${imgIdx + 1}`}
                          allowRemove={proj.images.length > 1}
                          onChangeUrl={(nextUrl) =>
                            updateDraft((p) => ({
                              ...p,
                              projects: p.projects.map((item) => {
                                if (item.id !== proj.id) return item;
                                if (!nextUrl && item.images.length > 1) {
                                  return {
                                    ...item,
                                    images: item.images.filter((_, i) => i !== imgIdx),
                                  };
                                }
                                return {
                                  ...item,
                                  images: item.images.map((url, i) =>
                                    i === imgIdx ? nextUrl : url,
                                  ),
                                };
                              }),
                            }))
                          }
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* F. Homepage Layout, Section Headers & Work Process */}
          {activeTab === 'homepage' && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-bold text-[#101D3B]">
                Homepage Copy, Section Headers &amp; Visibility
              </h2>

              <LocalizedInput
                label="Hero Headline"
                value={draft.homepage.heroHeadline}
                onChange={(heroHeadline) =>
                  updateDraft((p) => ({...p, homepage: {...p.homepage, heroHeadline}}))
                }
              />
              <LocalizedTextarea
                label="Hero Supporting Text"
                rows={2}
                value={draft.homepage.heroSubheadline}
                onChange={(heroSubheadline) =>
                  updateDraft((p) => ({...p, homepage: {...p.homepage, heroSubheadline}}))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <LocalizedInput
                  label="Hero Primary Button Text"
                  value={draft.homepage.heroPrimaryCtaText}
                  onChange={(heroPrimaryCtaText) =>
                    updateDraft((p) => ({...p, homepage: {...p.homepage, heroPrimaryCtaText}}))
                  }
                />
                <LocalizedInput
                  label="Hero Secondary Button Text"
                  value={draft.homepage.heroSecondaryCtaText}
                  onChange={(heroSecondaryCtaText) =>
                    updateDraft((p) => ({...p, homepage: {...p.homepage, heroSecondaryCtaText}}))
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                    Hero Primary CTA Route / URL
                  </label>
                  <input
                    type="text"
                    value={draft.homepage.heroPrimaryCtaLink}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        homepage: {...p.homepage, heroPrimaryCtaLink: e.target.value},
                      }))
                    }
                    className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 font-mono text-xs focus:border-[#C6A449] focus:outline-none"
                  />
                </div>
                <div className="border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                    Hero Secondary CTA Route / URL
                  </label>
                  <input
                    type="text"
                    value={draft.homepage.heroSecondaryCtaLink}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        homepage: {...p.homepage, heroSecondaryCtaLink: e.target.value},
                      }))
                    }
                    className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 font-mono text-xs focus:border-[#C6A449] focus:outline-none"
                  />
                </div>
              </div>

              {/* Section Titles & Subtitles */}
              <div className="space-y-4 border-t border-[#101D3B]/10 pt-5">
                <h3 className="font-display text-base font-bold text-[#101D3B]">
                  Section Headings &amp; Subtitles
                </h3>

                <LocalizedInput
                  label="Services Section Title"
                  value={draft.homepage.servicesSectionTitle}
                  onChange={(servicesSectionTitle) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, servicesSectionTitle},
                    }))
                  }
                />
                <LocalizedTextarea
                  label="Services Section Subtitle"
                  rows={2}
                  value={draft.homepage.servicesSectionSubtitle}
                  onChange={(servicesSectionSubtitle) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, servicesSectionSubtitle},
                    }))
                  }
                />

                <LocalizedInput
                  label="Projects Section Title"
                  value={draft.homepage.projectsSectionTitle}
                  onChange={(projectsSectionTitle) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, projectsSectionTitle},
                    }))
                  }
                />
                <LocalizedTextarea
                  label="Projects Section Subtitle"
                  rows={2}
                  value={draft.homepage.projectsSectionSubtitle}
                  onChange={(projectsSectionSubtitle) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, projectsSectionSubtitle},
                    }))
                  }
                />

                <LocalizedTextarea
                  label="Illustrative Gallery Disclosure Notice"
                  rows={2}
                  value={draft.homepage.projectsIllustrativeNotice}
                  onChange={(projectsIllustrativeNotice) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, projectsIllustrativeNotice},
                    }))
                  }
                />

                <LocalizedInput
                  label="Why Choose MTH Title"
                  value={draft.homepage.whyChooseTitle}
                  onChange={(whyChooseTitle) =>
                    updateDraft((p) => ({...p, homepage: {...p.homepage, whyChooseTitle}}))
                  }
                />
                <LocalizedTextarea
                  label="Why Choose MTH Subtitle"
                  rows={2}
                  value={draft.homepage.whyChooseSubtitle}
                  onChange={(whyChooseSubtitle) =>
                    updateDraft((p) => ({...p, homepage: {...p.homepage, whyChooseSubtitle}}))
                  }
                />

                <LocalizedInput
                  label="Work Process Title"
                  value={draft.homepage.processTitle}
                  onChange={(processTitle) =>
                    updateDraft((p) => ({...p, homepage: {...p.homepage, processTitle}}))
                  }
                />
                <LocalizedTextarea
                  label="Work Process Subtitle"
                  rows={2}
                  value={draft.homepage.processSubtitle}
                  onChange={(processSubtitle) =>
                    updateDraft((p) => ({...p, homepage: {...p.homepage, processSubtitle}}))
                  }
                />

                <LocalizedInput
                  label="Contact CTA Title"
                  value={draft.homepage.contactCtaTitle}
                  onChange={(contactCtaTitle) =>
                    updateDraft((p) => ({...p, homepage: {...p.homepage, contactCtaTitle}}))
                  }
                />
                <LocalizedTextarea
                  label="Contact CTA Subtitle"
                  rows={2}
                  value={draft.homepage.contactCtaSubtitle}
                  onChange={(contactCtaSubtitle) =>
                    updateDraft((p) => ({...p, homepage: {...p.homepage, contactCtaSubtitle}}))
                  }
                />
              </div>

              {/* Structured Work Process Steps */}
              <div className="space-y-4 border-t border-[#101D3B]/10 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#101D3B]">
                      Execution Process Steps ({draft.workProcess.length})
                    </h3>
                    <p className="text-xs text-[#525B68]">
                      Edit step numbers, titles, and engineering phase descriptions.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        workProcess: [
                          ...p.workProcess,
                          {
                            id: `step-${Date.now()}`,
                            stepNumber: String(p.workProcess.length + 1).padStart(2, '0'),
                            title: {en: 'New Phase', bn: 'নতুন ধাপ'},
                            description: {
                              en: 'Describe this project phase.',
                              bn: 'এই ধাপের বিবরণ লিখুন।',
                            },
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 border border-[#101D3B]/20 bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Step</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.workProcess.map((step) => (
                    <div key={step.id} className="space-y-3 border border-[#101D3B]/12 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-bold uppercase text-[#101D3B]">
                            Step #
                          </label>
                          <input
                            type="text"
                            value={step.stepNumber}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                workProcess: p.workProcess.map((s) =>
                                  s.id === step.id ? {...s, stepNumber: e.target.value} : s,
                                ),
                              }))
                            }
                            className="w-20 border border-[#101D3B]/20 bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#101D3B] focus:border-[#C6A449] focus:outline-none"
                          />
                        </div>
                        {draft.workProcess.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                workProcess: p.workProcess.filter((s) => s.id !== step.id),
                              }))
                            }
                            className="border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                            aria-label="Delete step"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <LocalizedInput
                        label={`Step ${step.stepNumber} Title`}
                        value={step.title}
                        onChange={(title) =>
                          updateDraft((p) => ({
                            ...p,
                            workProcess: p.workProcess.map((s) =>
                              s.id === step.id ? {...s, title} : s,
                            ),
                          }))
                        }
                      />
                      <LocalizedTextarea
                        label={`Step ${step.stepNumber} Description`}
                        rows={2}
                        value={step.description}
                        onChange={(description) =>
                          updateDraft((p) => ({
                            ...p,
                            workProcess: p.workProcess.map((s) =>
                              s.id === step.id ? {...s, description} : s,
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#101D3B]/10 bg-[#F5F6F8] p-5">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#101D3B]">
                  Visible Homepage Sections
                </h3>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    Object.keys(draft.homepage.sectionVisibility) as Array<
                      keyof SiteData['homepage']['sectionVisibility']
                    >
                  ).map((key) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 border border-[#101D3B]/10 bg-white px-3 py-2 text-xs font-semibold capitalize"
                    >
                      <input
                        type="checkbox"
                        checked={draft.homepage.sectionVisibility[key]}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            homepage: {
                              ...p.homepage,
                              sectionVisibility: {
                                ...p.homepage.sectionVisibility,
                                [key]: e.target.checked,
                              },
                            },
                          }))
                        }
                      />
                      <span>{key}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* G. Media Assets */}
          {activeTab === 'media' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#101D3B]">
                  Global Media &amp; Brand Assets
                </h2>
                <p className="text-xs text-[#525B68]">
                  Images are automatically resized and converted to WebP before committing to <code className="font-mono">/public/uploads/</code>.
                </p>
              </div>

              <ImageUploadField
                label="Company Logo"
                imageUrl={draft.settings.logoUrl}
                uploadLabel="mth-logo"
                onChangeUrl={(logoUrl) =>
                  updateDraft((p) => ({...p, settings: {...p.settings, logoUrl}}))
                }
              />

              <ImageUploadField
                label="Hero Background Image"
                imageUrl={draft.homepage.heroBackgroundImage}
                uploadLabel="hero-background"
                onChangeUrl={(heroBackgroundImage) =>
                  updateDraft((p) => ({
                    ...p,
                    homepage: {...p.homepage, heroBackgroundImage},
                  }))
                }
              />

              <ImageUploadField
                label="About Section Image"
                imageUrl={draft.homepage.aboutImage}
                uploadLabel="about-section"
                onChangeUrl={(aboutImage) =>
                  updateDraft((p) => ({...p, homepage: {...p.homepage, aboutImage}}))
                }
              />

              <ImageUploadField
                label="Chairman Portrait"
                imageUrl={draft.chairman.image}
                uploadLabel="chairman-portrait"
                onChangeUrl={(image) =>
                  updateDraft((p) => ({...p, chairman: {...p.chairman, image}}))
                }
              />

              <ImageUploadField
                label="Browser Favicon"
                imageUrl={draft.settings.faviconUrl}
                uploadLabel="favicon"
                onChangeUrl={(faviconUrl) =>
                  updateDraft((p) => ({...p, settings: {...p.settings, faviconUrl}}))
                }
              />

              <ImageUploadField
                label="Open Graph Social Share Image"
                imageUrl={draft.seo.ogImage}
                uploadLabel="og-share"
                onChangeUrl={(ogImage) =>
                  updateDraft((p) => ({...p, seo: {...p.seo, ogImage}}))
                }
              />
            </div>
          )}

          {/* H. Contact & WhatsApp */}
          {activeTab === 'contact' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#101D3B]">
                Contact &amp; WhatsApp Configuration
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
                  <label className="block text-xs font-bold uppercase text-[#101D3B]">
                    Chairman Phone
                  </label>
                  <input
                    type="text"
                    value={draft.contact.chairmanPhone}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        contact: {...p.contact, chairmanPhone: e.target.value},
                      }))
                    }
                    className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm focus:border-[#C6A449] focus:outline-none"
                  />
                </div>

                <div className="border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
                  <label className="block text-xs font-bold uppercase text-[#101D3B]">
                    Office Phone
                  </label>
                  <input
                    type="text"
                    value={draft.contact.officePhone}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        contact: {...p.contact, officePhone: e.target.value},
                      }))
                    }
                    className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm focus:border-[#C6A449] focus:outline-none"
                  />
                </div>

                <div className="border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
                  <label className="block text-xs font-bold uppercase text-[#101D3B]">
                    Official Email
                  </label>
                  <input
                    type="email"
                    value={draft.contact.email}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        contact: {...p.contact, email: e.target.value},
                      }))
                    }
                    className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm focus:border-[#C6A449] focus:outline-none"
                  />
                </div>
              </div>

              <LocalizedTextarea
                label="Office Address"
                rows={2}
                value={draft.contact.address}
                onChange={(address) =>
                  updateDraft((p) => ({...p, contact: {...p.contact, address}}))
                }
              />

              <div className="border border-[#25D366]/40 bg-[#25D366]/5 p-4 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                  Central WhatsApp Integration
                </div>
                <div>
                  <label className="block font-mono text-xs text-[#525B68]">
                    WhatsApp Number (Country Code + Digits, e.g. 8801722676477)
                  </label>
                  <input
                    type="text"
                    value={draft.contact.whatsappNumber}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        contact: {...p.contact, whatsappNumber: e.target.value},
                      }))
                    }
                    className="mt-1 w-full max-w-sm border border-[#101D3B]/20 bg-white px-3 py-2 font-mono text-sm focus:border-[#C6A449] focus:outline-none"
                  />
                </div>
                <LocalizedTextarea
                  label="Prefilled Inquiry Message"
                  rows={2}
                  value={draft.contact.whatsappDefaultMessage}
                  onChange={(whatsappDefaultMessage) =>
                    updateDraft((p) => ({
                      ...p,
                      contact: {...p.contact, whatsappDefaultMessage},
                    }))
                  }
                />
              </div>

              <div className="border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5">
                <label className="block text-xs font-bold uppercase text-[#101D3B]">
                  Google Maps URL
                </label>
                <input
                  type="url"
                  value={draft.contact.googleMapsUrl}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      contact: {...p.contact, googleMapsUrl: e.target.value},
                    }))
                  }
                  className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 font-mono text-xs focus:border-[#C6A449] focus:outline-none"
                />
              </div>

              <div className="space-y-3 border border-[#101D3B]/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-[#101D3B]">
                    Social Media Links
                  </span>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={draft.settings.showSocialLinks}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          settings: {...p.settings, showSocialLinks: e.target.checked},
                        }))
                      }
                    />
                    <span>Show Social Links on Public Site</span>
                  </label>
                </div>

                {draft.contact.socialLinks.map((soc) => (
                  <div key={soc.id} className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex w-28 items-center gap-2 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={soc.enabled}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            contact: {
                              ...p.contact,
                              socialLinks: p.contact.socialLinks.map((item) =>
                                item.id === soc.id
                                  ? {...item, enabled: e.target.checked}
                                  : item,
                              ),
                            },
                          }))
                        }
                      />
                      <span>{soc.label}</span>
                    </label>
                    <input
                      type="url"
                      value={soc.url}
                      placeholder={`https://${soc.platform}.com/...`}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          contact: {
                            ...p.contact,
                            socialLinks: p.contact.socialLinks.map((item) =>
                              item.id === soc.id ? {...item, url: e.target.value} : item,
                            ),
                          },
                        }))
                      }
                      className="flex-1 border border-[#101D3B]/20 bg-[#F5F6F8] px-3 py-1.5 text-xs focus:border-[#C6A449] focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* I. SEO & Language */}
          {activeTab === 'seo' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#101D3B]">
                SEO Metadata &amp; Language Controls
              </h2>

              <div className="flex flex-wrap items-center gap-6 border border-[#101D3B]/10 bg-[#F5F6F8] p-4">
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={draft.settings.languageFeatureEnabled}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        settings: {...p.settings, languageFeatureEnabled: e.target.checked},
                      }))
                    }
                  />
                  <span>Enable Public English / Bangla Switcher</span>
                </label>

                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold">Default Language:</span>
                  <select
                    value={draft.settings.defaultLanguage}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        settings: {
                          ...p.settings,
                          defaultLanguage: e.target.value as 'en' | 'bn',
                        },
                      }))
                    }
                    className="border border-[#101D3B]/20 bg-white px-2.5 py-1 text-xs font-semibold"
                  >
                    <option value="en">English (en)</option>
                    <option value="bn">Bangla (bn)</option>
                  </select>
                </div>
              </div>

              <LocalizedInput
                label="Global Homepage SEO Title"
                value={draft.seo.siteTitle}
                onChange={(siteTitle) =>
                  updateDraft((p) => ({...p, seo: {...p.seo, siteTitle}}))
                }
              />
              <LocalizedTextarea
                label="Global Meta Description"
                rows={2}
                value={draft.seo.metaDescription}
                onChange={(metaDescription) =>
                  updateDraft((p) => ({...p, seo: {...p.seo, metaDescription}}))
                }
              />

              <div className="space-y-4 border-t border-[#101D3B]/10 pt-4">
                <h3 className="font-display text-base font-bold text-[#101D3B]">
                  Individual Page SEO Titles &amp; Descriptions
                </h3>
                {(
                  Object.keys(draft.seo.pageTitles) as Array<keyof SiteData['seo']['pageTitles']>
                ).map((pageKey) => (
                  <div key={pageKey} className="space-y-3 border border-[#101D3B]/10 p-4">
                    <LocalizedInput
                      label={`${pageKey} page title`}
                      value={draft.seo.pageTitles[pageKey]}
                      onChange={(nextVal) =>
                        updateDraft((p) => ({
                          ...p,
                          seo: {
                            ...p.seo,
                            pageTitles: {...p.seo.pageTitles, [pageKey]: nextVal},
                          },
                        }))
                      }
                    />
                    <LocalizedTextarea
                      label={`${pageKey} meta description`}
                      rows={2}
                      value={draft.seo.pageDescriptions[pageKey]}
                      onChange={(nextDesc) =>
                        updateDraft((p) => ({
                          ...p,
                          seo: {
                            ...p.seo,
                            pageDescriptions: {
                              ...p.seo.pageDescriptions,
                              [pageKey]: nextDesc,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* J. Website Settings */}
          {activeTab === 'settings' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-[#101D3B]">
                Theme &amp; Footer Settings
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="border border-[#101D3B]/10 bg-[#F5F6F8] p-4">
                  <label className="block text-xs font-bold uppercase text-[#101D3B]">
                    Primary Color (Deep Navy)
                  </label>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      type="color"
                      value={draft.settings.primaryColor}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          settings: {...p.settings, primaryColor: e.target.value},
                        }))
                      }
                      className="h-9 w-14 border border-[#101D3B]/20"
                    />
                    <span className="font-mono text-xs">{draft.settings.primaryColor}</span>
                  </div>
                </div>

                <div className="border border-[#101D3B]/10 bg-[#F5F6F8] p-4">
                  <label className="block text-xs font-bold uppercase text-[#101D3B]">
                    Accent Color (Gold)
                  </label>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      type="color"
                      value={draft.settings.secondaryColor}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          settings: {...p.settings, secondaryColor: e.target.value},
                        }))
                      }
                      className="h-9 w-14 border border-[#101D3B]/20"
                    />
                    <span className="font-mono text-xs">{draft.settings.secondaryColor}</span>
                  </div>
                </div>
              </div>

              <LocalizedTextarea
                label="Footer Introduction Text"
                rows={2}
                value={draft.settings.footerDescription}
                onChange={(footerDescription) =>
                  updateDraft((p) => ({
                    ...p,
                    settings: {...p.settings, footerDescription},
                  }))
                }
              />

              <LocalizedInput
                label="Footer Copyright Notice"
                value={draft.settings.copyrightText}
                onChange={(copyrightText) =>
                  updateDraft((p) => ({
                    ...p,
                    settings: {...p.settings, copyrightText},
                  }))
                }
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
