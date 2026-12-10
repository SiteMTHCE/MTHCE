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
  Users,
  ArrowLeft,
  Loader2,
  Quote,
} from 'lucide-react';
import type {
  ClientReviewEntry,
  ManagingDirectorEntry,
  ProjectEntry,
  ServiceEntry,
  SiteData,
} from '../types/site';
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
  | 'directors'
  | 'services'
  | 'projects'
  | 'reviews'
  | 'homepage'
  | 'media'
  | 'contact'
  | 'seo'
  | 'settings';

const SIDEBAR_ITEMS: Array<{id: AdminTab; label: string; icon: typeof LayoutDashboard}> = [
  {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
  {id: 'company', label: 'Company Info', icon: Building2},
  {id: 'chairman', label: 'Chairman Profile', icon: UserCheck},
  {id: 'directors', label: 'Managing Directors', icon: Users},
  {id: 'services', label: 'Services', icon: Wrench},
  {id: 'projects', label: 'Projects (Done & Ongoing)', icon: FolderKanban},
  {id: 'reviews', label: 'Client Reviews', icon: Quote},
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
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#525B68]">GitHub Repository Sync</span>
              <span className={session.githubConfigured ? 'font-bold text-emerald-700' : 'font-bold text-amber-700'}>
                {session.githubConfigured
                  ? session.githubRepo
                  : session.githubOwnerHasSpace
                    ? 'Invalid GITHUB_OWNER (has space)'
                    : 'Not Configured'}
              </span>
            </div>
            {!session.githubConfigured &&
              session.functionsAvailable &&
              ((session.missingGithubVars && session.missingGithubVars.length > 0) ||
                session.githubOwnerHasSpace) && (
                <p className="border-t border-[#101D3B]/10 pt-2 text-[11px] leading-relaxed text-amber-800">
                  {session.githubOwnerHasSpace
                    ? 'GITHUB_OWNER must be your exact GitHub username from the repository URL (no spaces).'
                    : `Add in Cloudflare Worker Settings → Variables & Secrets: ${session.missingGithubVars?.join(', ')}`}
                </p>
              )}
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

  const addProject = (status: 'completed' | 'ongoing' = 'completed') => {
    const isOngoing = status === 'ongoing';
    const newProj: ProjectEntry = {
      id: `project-${Date.now()}`,
      order: draft.projects.length + 1,
      published: true,
      featured: false,
      isIllustrative: false,
      status,
      category: {en: 'Civil Construction', bn: 'সিভিল নির্মাণ'},
      title: {
        en: isOngoing ? 'New Ongoing MTH Project' : 'New Completed MTH Project',
        bn: isOngoing ? 'নতুন চলমান এমটিএইচ প্রকল্প' : 'নতুন সম্পন্ন এমটিএইচ প্রকল্প',
      },
      shortDescription: {en: 'Brief summary of project scope.', bn: 'প্রকল্পের সংক্ষিপ্ত বিবরণ।'},
      fullDescription: {en: 'Complete structural details and engineering execution.', bn: 'বিস্তারিত নির্মাণ বিবরণ।'},
      location: {en: 'Chattogram, Bangladesh', bn: 'চট্টগ্রাম, বাংলাদেশ'},
      dateLabel: {en: isOngoing ? 'Ongoing (2025)' : '2025', bn: isOngoing ? 'চলমান (২০২৫)' : '২০২৫'},
      images: ['/images/projects/umpl-1.jpg'],
      scopeTags: {en: ['Civil Works'], bn: ['সিভিল ওয়ার্ক']},
    };
    updateDraft((prev) => ({...prev, projects: [...prev.projects, newProj]}));
  };

  const addManagingDirector = () => {
    const current = draft.managingDirectors || [];
    const newMd: ManagingDirectorEntry = {
      id: `md-${Date.now()}`,
      order: current.length + 1,
      name: {en: 'New Managing Director', bn: 'নতুন ম্যানেজিং ডিরেক্টর'},
      designation: {en: 'Managing Director', bn: 'ম্যানেজিং ডিরেক্টর'},
      division: {en: 'Engineering Division', bn: 'প্রকৌশল বিভাগ'},
      qualification: {en: 'Engineering & Operations', bn: 'প্রকৌশল ও পরিচালনা'},
      biography: {en: 'Division leadership and site execution oversight.', bn: 'বিভাগীয় নেতৃত্ব ও সাইট বাস্তবায়ন তদারকি।'},
      image: '',
      phone: '',
      email: '',
      roles: {en: ['Project Engineer', 'Site Engineer'], bn: ['প্রজেক্ট ইঞ্জিনিয়ার', 'সাইট ইঞ্জিনিয়ার']},
    };
    updateDraft((prev) => ({
      ...prev,
      managingDirectors: [...(prev.managingDirectors || []), newMd],
    }));
  };

  const moveManagingDirector = (idx: number, dir: -1 | 1) => {
    updateDraft((prev) => {
      const sorted = [...(prev.managingDirectors || [])].sort((a, b) => a.order - b.order);
      const target = idx + dir;
      if (target < 0 || target >= sorted.length) return prev;
      [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
      return {
        ...prev,
        managingDirectors: sorted.map((m, i) => ({...m, order: i + 1})),
      };
    });
  };

  const addClientReview = () => {
    const current = draft.clientReviews || [];
    const newRev: ClientReviewEntry = {
      id: `review-${Date.now()}`,
      order: current.length + 1,
      published: true,
      companyName: {en: 'Client Organization Name', bn: 'ক্লায়েন্ট প্রতিষ্ঠানের নাম'},
      companyLogo: '',
      reviewerName: {en: '', bn: ''},
      reviewerRole: {en: '', bn: ''},
      projectName: {en: '', bn: ''},
      comment: {
        en: 'Write client feedback or project endorsement here.',
        bn: 'এখানে ক্লায়েন্টের মতামত বা প্রশংসাপত্র লিখুন।',
      },
    };
    updateDraft((prev) => ({
      ...prev,
      clientReviews: [...(prev.clientReviews || []), newRev],
    }));
  };

  const moveClientReview = (idx: number, dir: -1 | 1) => {
    updateDraft((prev) => {
      const sorted = [...(prev.clientReviews || [])].sort((a, b) => a.order - b.order);
      const target = idx + dir;
      if (target < 0 || target >= sorted.length) return prev;
      [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
      return {
        ...prev,
        clientReviews: sorted.map((r, i) => ({...r, order: i + 1})),
      };
    });
  };

  const sortedServices = [...draft.services].sort((a, b) => a.order - b.order);
  const sortedProjects = [...draft.projects].sort((a, b) => a.order - b.order);
  const sortedMds = [...(draft.managingDirectors || [])].sort((a, b) => a.order - b.order);
  const sortedReviews = [...(draft.clientReviews || [])].sort((a, b) => a.order - b.order);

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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border border-[#101D3B]/12 bg-[#F5F6F8] p-5">
                  <div className="font-mono text-xs uppercase text-[#525B68]">Published Services</div>
                  <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#101D3B]">
                    {draft.services.filter((s) => s.published).length} / {draft.services.length}
                  </div>
                </div>

                <div className="border border-[#101D3B]/12 bg-[#F5F6F8] p-5">
                  <div className="font-mono text-xs uppercase text-[#525B68]">Completed Projects</div>
                  <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#101D3B]">
                    {draft.projects.filter((p) => p.published && p.status !== 'ongoing').length}
                  </div>
                </div>

                <div className="border border-[#101D3B]/12 bg-[#F5F6F8] p-5">
                  <div className="font-mono text-xs uppercase text-[#525B68]">Ongoing Projects</div>
                  <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#101D3B]">
                    {draft.projects.filter((p) => p.published && p.status === 'ongoing').length}
                  </div>
                </div>

                <div className="border border-[#101D3B]/12 bg-[#F5F6F8] p-5">
                  <div className="font-mono text-xs uppercase text-[#525B68]">Client Reviews</div>
                  <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#101D3B]">
                    {sortedReviews.filter((r) => r.published).length}
                  </div>
                </div>
              </div>

              <div className="border border-[#101D3B]/10 bg-[#F5F6F8] p-5 text-sm">
                <h2 className="font-display text-base font-bold text-[#101D3B]">Quick Actions</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('chairman')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Edit Chairman Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('directors')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Manage Managing Directors ({sortedMds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Manage Completed &amp; Ongoing Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Manage Client Reviews
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className="border border-[#101D3B]/20 bg-white px-4 py-2 text-xs font-semibold hover:border-[#C6A449]"
                  >
                    Manage Services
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
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#101D3B]">Chairman Profile</h2>
                  <p className="text-xs text-[#525B68]">
                    Update the Chairman portrait, credentials, message, and direct phone number.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('directors')}
                  className="inline-flex items-center gap-1.5 border border-[#101D3B]/20 bg-[#F5F6F8] px-3.5 py-2 text-xs font-semibold text-[#101D3B] hover:border-[#C6A449]"
                >
                  <Users className="h-3.5 w-3.5 text-[#C6A449]" />
                  <span>Manage Managing Directors ({sortedMds.length})</span>
                </button>
              </div>

              <div className="space-y-5">
                <ImageUploadField
                  label="Chairman Portrait"
                  suggestedSize="800 × 1000 px (4:5 portrait)"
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
            </div>
          )}

          {/* C2. Managing Directors (Organogram & Leadership Details) */}
          {activeTab === 'directors' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#101D3B]">
                    Managing Directors — Details &amp; Organogram ({sortedMds.length})
                  </h2>
                  <p className="text-xs text-[#525B68]">
                    Add or edit Managing Directors&apos; portraits, qualifications, biographies, contact details, and engineering teams. Shown on the Home, Chairman, and About Organogram pages.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addManagingDirector}
                  className="inline-flex items-center gap-1.5 bg-[#101D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Managing Director</span>
                </button>
              </div>

              <div className="space-y-6">
                {sortedMds.map((md, idx) => (
                  <div key={md.id} className="space-y-4 border border-[#101D3B]/15 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101D3B]/10 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="bg-[#101D3B] px-2.5 py-1 font-mono text-xs font-bold text-[#C6A449]">
                          MD #{idx + 1}
                        </span>
                        <span className="font-display text-base font-bold text-[#101D3B]">
                          {md.name.en}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => moveManagingDirector(idx, -1)}
                          disabled={idx === 0}
                          className="border border-[#101D3B]/15 p-1.5 disabled:opacity-30"
                          aria-label="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveManagingDirector(idx, 1)}
                          disabled={idx === sortedMds.length - 1}
                          className="border border-[#101D3B]/15 p-1.5 disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              managingDirectors: (p.managingDirectors || []).filter(
                                (m) => m.id !== md.id,
                              ),
                            }))
                          }
                          className="border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                          aria-label="Delete Managing Director"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <ImageUploadField
                      label="Managing Director Portrait (Displayed smaller than Chairman)"
                      suggestedSize="500 × 600 px (4:5 portrait, smaller frame than Chairman)"
                      imageUrl={md.image}
                      uploadLabel={`md-${md.id}`}
                      allowRemove={Boolean(md.image)}
                      onChangeUrl={(image) =>
                        updateDraft((p) => ({
                          ...p,
                          managingDirectors: (p.managingDirectors || []).map((m) =>
                            m.id === md.id ? {...m, image} : m,
                          ),
                        }))
                      }
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <LocalizedInput
                        label="Full Name"
                        value={md.name}
                        onChange={(name) =>
                          updateDraft((p) => ({
                            ...p,
                            managingDirectors: (p.managingDirectors || []).map((m) =>
                              m.id === md.id ? {...m, name} : m,
                            ),
                          }))
                        }
                      />
                      <LocalizedInput
                        label="Designation"
                        value={md.designation}
                        onChange={(designation) =>
                          updateDraft((p) => ({
                            ...p,
                            managingDirectors: (p.managingDirectors || []).map((m) =>
                              m.id === md.id ? {...m, designation} : m,
                            ),
                          }))
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <LocalizedInput
                        label="Engineering Division"
                        value={md.division}
                        onChange={(division) =>
                          updateDraft((p) => ({
                            ...p,
                            managingDirectors: (p.managingDirectors || []).map((m) =>
                              m.id === md.id ? {...m, division} : m,
                            ),
                          }))
                        }
                      />
                      <LocalizedInput
                        label="Qualification / Expertise"
                        value={md.qualification}
                        onChange={(qualification) =>
                          updateDraft((p) => ({
                            ...p,
                            managingDirectors: (p.managingDirectors || []).map((m) =>
                              m.id === md.id ? {...m, qualification} : m,
                            ),
                          }))
                        }
                      />
                    </div>

                    <LocalizedTextarea
                      label="Full Biography / Profile Details & Responsibilities"
                      rows={4}
                      value={md.biography}
                      onChange={(biography) =>
                        updateDraft((p) => ({
                          ...p,
                          managingDirectors: (p.managingDirectors || []).map((m) =>
                            m.id === md.id ? {...m, biography} : m,
                          ),
                        }))
                      }
                    />

                    <div className="grid grid-cols-1 gap-4 border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                          Direct Phone (Optional)
                        </label>
                        <input
                          type="text"
                          value={md.phone}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              managingDirectors: (p.managingDirectors || []).map((m) =>
                                m.id === md.id ? {...m, phone: e.target.value} : m,
                              ),
                            }))
                          }
                          placeholder="+8801XXXXXXXXX"
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm focus:border-[#C6A449] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                          Direct Email (Optional)
                        </label>
                        <input
                          type="email"
                          value={md.email || ''}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              managingDirectors: (p.managingDirectors || []).map((m) =>
                                m.id === md.id ? {...m, email: e.target.value} : m,
                              ),
                            }))
                          }
                          placeholder="director@mthce.com"
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-sm focus:border-[#C6A449] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border border-[#101D3B]/10 bg-[#F5F6F8]/60 p-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#101D3B]">
                          Team Roles Under MD (EN — one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={md.roles.en.join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value
                              .split('\n')
                              .map((l) => l.trim())
                              .filter(Boolean);
                            updateDraft((p) => ({
                              ...p,
                              managingDirectors: (p.managingDirectors || []).map((m) =>
                                m.id === md.id ? {...m, roles: {...m.roles, en: lines}} : m,
                              ),
                            }));
                          }}
                          className="mt-1.5 w-full border border-[#101D3B]/20 bg-white px-3 py-2 text-xs focus:border-[#C6A449] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#101D3B]">
                          Team Roles Under MD (BN — প্রতি লাইনে একটি)
                        </label>
                        <textarea
                          rows={3}
                          value={md.roles.bn.join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value
                              .split('\n')
                              .map((l) => l.trim())
                              .filter(Boolean);
                            updateDraft((p) => ({
                              ...p,
                              managingDirectors: (p.managingDirectors || []).map((m) =>
                                m.id === md.id ? {...m, roles: {...m.roles, bn: lines}} : m,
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
                      suggestedSize="1200 × 800 px (3:2 landscape)"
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

          {/* E. Projects Management (Completed & Running/Ongoing) */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#101D3B]">
                    Projects &amp; Gallery Management ({sortedProjects.length})
                  </h2>
                  <p className="text-xs text-[#525B68]">
                    Completed: {sortedProjects.filter((p) => p.status !== 'ongoing').length} · Running &amp; Ongoing:{' '}
                    {sortedProjects.filter((p) => p.status === 'ongoing').length}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => addProject('completed')}
                    className="inline-flex items-center gap-1.5 bg-[#101D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Completed Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addProject('ongoing')}
                    className="inline-flex items-center gap-1.5 border border-[#C6A449] bg-[#C6A449]/15 px-4 py-2 text-xs font-bold text-[#101D3B] hover:bg-[#C6A449]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Running / Ongoing Project</span>
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                {sortedProjects.map((proj) => (
                  <div key={proj.id} className="space-y-4 border border-[#101D3B]/15 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101D3B]/10 pb-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
                            proj.status === 'ongoing'
                              ? 'bg-[#101D3B] text-[#C6A449]'
                              : 'border border-[#101D3B]/20 bg-[#F5F6F8] text-[#101D3B]'
                          }`}
                        >
                          {proj.status === 'ongoing' ? 'Running & Ongoing' : 'Completed'}
                        </span>
                        <span className="font-display text-base font-bold text-[#101D3B]">
                          {proj.title.en}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                        <label className="inline-flex items-center gap-1.5">
                          <span>Status:</span>
                          <select
                            value={proj.status === 'ongoing' ? 'ongoing' : 'completed'}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === proj.id
                                    ? {
                                        ...item,
                                        status: e.target.value as 'completed' | 'ongoing',
                                      }
                                    : item,
                                ),
                              }))
                            }
                            className="border border-[#101D3B]/20 bg-white px-2 py-1 text-xs font-semibold text-[#101D3B]"
                          >
                            <option value="completed">Completed Project</option>
                            <option value="ongoing">Running &amp; Ongoing</option>
                          </select>
                        </label>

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
                          suggestedSize="1280 × 800 px (16:10 landscape)"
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

          {/* E2. Our Reputed Client Reviews Management */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#101D3B]">
                    Our Reputed Client Reviews ({sortedReviews.length})
                  </h2>
                  <p className="text-xs text-[#525B68]">
                    Upload client company logos and add verified project reviews / endorsements shown on the public homepage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addClientReview}
                  className="inline-flex items-center gap-1.5 bg-[#101D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Client Review</span>
                </button>
              </div>

              {sortedReviews.length === 0 ? (
                <div className="border border-dashed border-[#101D3B]/25 bg-[#F5F6F8] p-8 text-center">
                  <Quote className="mx-auto h-7 w-7 text-[#C6A449]" />
                  <p className="mt-2 font-display text-base font-bold text-[#101D3B]">
                    No client reviews added yet
                  </p>
                  <p className="mt-1 text-xs text-[#525B68]">
                    Click &ldquo;Add Client Review&rdquo; above to upload a client company logo and comment.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {sortedReviews.map((rev, idx) => (
                    <div key={rev.id} className="space-y-4 border border-[#101D3B]/15 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101D3B]/10 pb-3">
                        <div className="flex items-center gap-3">
                          <span className="bg-[#101D3B] px-2.5 py-1 font-mono text-xs font-bold text-[#C6A449]">
                            #{idx + 1}
                          </span>
                          <span className="font-display text-base font-bold text-[#101D3B]">
                            {rev.companyName.en}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                            <input
                              type="checkbox"
                              checked={rev.published}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  clientReviews: (p.clientReviews || []).map((item) =>
                                    item.id === rev.id
                                      ? {...item, published: e.target.checked}
                                      : item,
                                  ),
                                }))
                              }
                            />
                            <span>Published</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => moveClientReview(idx, -1)}
                            disabled={idx === 0}
                            className="border border-[#101D3B]/15 p-1.5 disabled:opacity-30"
                            aria-label="Move review up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveClientReview(idx, 1)}
                            disabled={idx === sortedReviews.length - 1}
                            className="border border-[#101D3B]/15 p-1.5 disabled:opacity-30"
                            aria-label="Move review down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                clientReviews: (p.clientReviews || []).filter(
                                  (item) => item.id !== rev.id,
                                ),
                              }))
                            }
                            className="border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                            aria-label="Delete review"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <ImageUploadField
                        label="Client Company Logo"
                        suggestedSize="400 × 200 px (2:1 horizontal transparent PNG or WebP)"
                        imageUrl={rev.companyLogo}
                        uploadLabel={`client-logo-${rev.id}`}
                        allowRemove={Boolean(rev.companyLogo)}
                        onChangeUrl={(companyLogo) =>
                          updateDraft((p) => ({
                            ...p,
                            clientReviews: (p.clientReviews || []).map((item) =>
                              item.id === rev.id ? {...item, companyLogo} : item,
                            ),
                          }))
                        }
                      />

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <LocalizedInput
                          label="Client Company Name"
                          value={rev.companyName}
                          onChange={(companyName) =>
                            updateDraft((p) => ({
                              ...p,
                              clientReviews: (p.clientReviews || []).map((item) =>
                                item.id === rev.id ? {...item, companyName} : item,
                              ),
                            }))
                          }
                        />
                        <LocalizedInput
                          label="Project Reference (Optional)"
                          value={rev.projectName}
                          onChange={(projectName) =>
                            updateDraft((p) => ({
                              ...p,
                              clientReviews: (p.clientReviews || []).map((item) =>
                                item.id === rev.id ? {...item, projectName} : item,
                              ),
                            }))
                          }
                        />
                      </div>

                      <LocalizedTextarea
                        label="Client Review / Comment"
                        rows={3}
                        value={rev.comment}
                        onChange={(comment) =>
                          updateDraft((p) => ({
                            ...p,
                            clientReviews: (p.clientReviews || []).map((item) =>
                              item.id === rev.id ? {...item, comment} : item,
                            ),
                          }))
                        }
                      />

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <LocalizedInput
                          label="Reviewer Name (Optional)"
                          value={rev.reviewerName}
                          onChange={(reviewerName) =>
                            updateDraft((p) => ({
                              ...p,
                              clientReviews: (p.clientReviews || []).map((item) =>
                                item.id === rev.id ? {...item, reviewerName} : item,
                              ),
                            }))
                          }
                        />
                        <LocalizedInput
                          label="Reviewer Designation / Role (Optional)"
                          value={rev.reviewerRole}
                          onChange={(reviewerRole) =>
                            updateDraft((p) => ({
                              ...p,
                              clientReviews: (p.clientReviews || []).map((item) =>
                                item.id === rev.id ? {...item, reviewerRole} : item,
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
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

              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#101D3B]/12 bg-[#F5F6F8] p-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#101D3B]">
                    Hero Background Slow-Motion Photo Reel
                  </div>
                  <p className="mt-1 text-xs text-[#525B68]">
                    {(draft.homepage.heroBackgroundImages || []).filter(Boolean).length > 0
                      ? `Currently playing ${(draft.homepage.heroBackgroundImages || []).filter(Boolean).length} custom curated photos in the Hero background.`
                      : 'Auto mode active: Hero background automatically cycles through all site photos (Projects, Services & About).'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('media')}
                  className="border border-[#101D3B]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#101D3B] hover:border-[#C6A449]"
                >
                  Edit Hero Background Photos →
                </button>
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
                  label="Ongoing Projects Section Title"
                  value={
                    draft.homepage.ongoingProjectsSectionTitle || {
                      en: 'Running & Ongoing Projects',
                      bn: 'চলমান ও অনগোয়িং প্রকল্পসমূহ',
                    }
                  }
                  onChange={(ongoingProjectsSectionTitle) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, ongoingProjectsSectionTitle},
                    }))
                  }
                />
                <LocalizedTextarea
                  label="Ongoing Projects Section Subtitle"
                  rows={2}
                  value={
                    draft.homepage.ongoingProjectsSectionSubtitle || {
                      en: 'Active civil, structural steel, mechanical, and infrastructure contracts currently under site execution.',
                      bn: 'বর্তমানে মাঠে চলমান সিভিল, স্টিল স্ট্রাকচার, মেকানিক্যাল এবং অবকাঠামো প্রকল্পসমূহ।',
                    }
                  }
                  onChange={(ongoingProjectsSectionSubtitle) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, ongoingProjectsSectionSubtitle},
                    }))
                  }
                />

                <LocalizedInput
                  label="Client Reviews Section Title"
                  value={
                    draft.homepage.clientReviewsTitle || {
                      en: 'Our Reputed Client Reviews',
                      bn: 'আমাদের সম্মানিত ক্লায়েন্টদের মতামত',
                    }
                  }
                  onChange={(clientReviewsTitle) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, clientReviewsTitle},
                    }))
                  }
                />
                <LocalizedTextarea
                  label="Client Reviews Section Subtitle"
                  rows={2}
                  value={
                    draft.homepage.clientReviewsSubtitle || {
                      en: 'Endorsements and feedback from industrial leaders, power plant operators, and infrastructure partners across Bangladesh.',
                      bn: 'দেশের শীর্ষস্থানীয় শিল্প প্রতিষ্ঠান, বিদ্যুৎকেন্দ্র ও অবকাঠামো অংশীদারদের মূল্যবান মতামত।',
                    }
                  }
                  onChange={(clientReviewsSubtitle) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, clientReviewsSubtitle},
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
                        checked={draft.homepage.sectionVisibility[key] !== false}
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
                suggestedSize="400 × 400 px (1:1 square transparent PNG or WebP)"
                imageUrl={draft.settings.logoUrl}
                uploadLabel="mth-logo"
                onChangeUrl={(logoUrl) =>
                  updateDraft((p) => ({...p, settings: {...p.settings, logoUrl}}))
                }
              />

              {/* Hero Background Slow-Motion Video-Style Slideshow Photos */}
              <div className="space-y-4 border border-[#101D3B]/15 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#101D3B]/10 pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#101D3B]">
                      Hero Background Slow-Motion Photo Reel ({(draft.homepage.heroBackgroundImages || []).length})
                    </h3>
                    <p className="mt-1 text-xs text-[#525B68]">
                      {(draft.homepage.heroBackgroundImages || []).filter(Boolean).length > 0
                        ? 'Hero background plays this custom photo list in slow-motion crossfade sequence.'
                        : 'Auto mode active: when this list is empty, the Hero automatically plays all published Project, Service & About photos from your site.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const collected: string[] = [];
                        const addUrl = (u?: string) => {
                          const clean = (u || '').trim();
                          if (clean && !collected.includes(clean)) collected.push(clean);
                        };
                        addUrl(draft.homepage.heroBackgroundImage);
                        addUrl(draft.homepage.aboutImage);
                        draft.projects
                          .filter((pr) => pr.published)
                          .forEach((pr) => (pr.images || []).forEach(addUrl));
                        draft.services
                          .filter((sr) => sr.published)
                          .forEach((sr) => addUrl(sr.image));
                        updateDraft((p) => ({
                          ...p,
                          homepage: {...p.homepage, heroBackgroundImages: collected},
                        }));
                      }}
                      className="border border-[#101D3B]/20 bg-[#F5F6F8] px-3 py-1.5 text-xs font-semibold text-[#101D3B] hover:border-[#C6A449]"
                    >
                      Load All Site Photos
                    </button>

                    {(draft.homepage.heroBackgroundImages || []).length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            homepage: {...p.homepage, heroBackgroundImages: []},
                          }))
                        }
                        className="border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        Use Auto Site Photos
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          homepage: {
                            ...p.homepage,
                            heroBackgroundImages: [
                              ...(p.homepage.heroBackgroundImages || []),
                              '',
                            ],
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1 bg-[#101D3B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#C6A449] hover:text-[#101D3B]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Hero Photo</span>
                    </button>
                  </div>
                </div>

                {(draft.homepage.heroBackgroundImages || []).length > 0 && (
                  <div className="space-y-4">
                    {(draft.homepage.heroBackgroundImages || []).map((bgUrl, bgIdx, arr) => (
                      <div key={`hero-bg-${bgIdx}`} className="space-y-2 border border-[#101D3B]/12 bg-[#F5F6F8]/40 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#101D3B]">
                            Slide #{String(bgIdx + 1).padStart(2, '0')}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={bgIdx === 0}
                              onClick={() =>
                                updateDraft((p) => {
                                  const next = [...(p.homepage.heroBackgroundImages || [])];
                                  [next[bgIdx], next[bgIdx - 1]] = [next[bgIdx - 1], next[bgIdx]];
                                  return {...p, homepage: {...p.homepage, heroBackgroundImages: next}};
                                })
                              }
                              className="border border-[#101D3B]/15 bg-white p-1 disabled:opacity-30"
                              aria-label="Move slide up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={bgIdx === arr.length - 1}
                              onClick={() =>
                                updateDraft((p) => {
                                  const next = [...(p.homepage.heroBackgroundImages || [])];
                                  [next[bgIdx], next[bgIdx + 1]] = [next[bgIdx + 1], next[bgIdx]];
                                  return {...p, homepage: {...p.homepage, heroBackgroundImages: next}};
                                })
                              }
                              className="border border-[#101D3B]/15 bg-white p-1 disabled:opacity-30"
                              aria-label="Move slide down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((p) => ({
                                  ...p,
                                  homepage: {
                                    ...p.homepage,
                                    heroBackgroundImages: (p.homepage.heroBackgroundImages || []).filter(
                                      (_, i) => i !== bgIdx,
                                    ),
                                  },
                                }))
                              }
                              className="border border-red-200 bg-red-50 p-1 text-red-700 hover:bg-red-100"
                              aria-label="Remove slide"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <ImageUploadField
                          label={`Hero Slideshow Photo #${bgIdx + 1}`}
                          suggestedSize="1920 × 1080 px (16:9 widescreen landscape)"
                          imageUrl={bgUrl}
                          uploadLabel={`hero-slide-${bgIdx + 1}`}
                          onChangeUrl={(nextUrl) =>
                            updateDraft((p) => {
                              const nextList = (p.homepage.heroBackgroundImages || []).map((u, i) =>
                                i === bgIdx ? nextUrl : u,
                              );
                              return {
                                ...p,
                                homepage: {
                                  ...p.homepage,
                                  heroBackgroundImages: nextList,
                                  heroBackgroundImage:
                                    bgIdx === 0 && nextUrl ? nextUrl : p.homepage.heroBackgroundImage,
                                },
                              };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}

                <ImageUploadField
                  label="Primary Fallback Hero Background Image"
                  suggestedSize="1920 × 1080 px (16:9 widescreen landscape)"
                  imageUrl={draft.homepage.heroBackgroundImage}
                  uploadLabel="hero-background"
                  onChangeUrl={(heroBackgroundImage) =>
                    updateDraft((p) => ({
                      ...p,
                      homepage: {...p.homepage, heroBackgroundImage},
                    }))
                  }
                />
              </div>

              <ImageUploadField
                label="About Section Image"
                suggestedSize="1200 × 825 px (16:11 landscape)"
                imageUrl={draft.homepage.aboutImage}
                uploadLabel="about-section"
                onChangeUrl={(aboutImage) =>
                  updateDraft((p) => ({...p, homepage: {...p.homepage, aboutImage}}))
                }
              />

              <ImageUploadField
                label="Chairman Portrait"
                suggestedSize="800 × 1000 px (4:5 portrait)"
                imageUrl={draft.chairman.image}
                uploadLabel="chairman-portrait"
                onChangeUrl={(image) =>
                  updateDraft((p) => ({...p, chairman: {...p.chairman, image}}))
                }
              />

              <ImageUploadField
                label="Browser Favicon"
                suggestedSize="256 × 256 px (1:1 square PNG or WebP)"
                imageUrl={draft.settings.faviconUrl}
                uploadLabel="favicon"
                onChangeUrl={(faviconUrl) =>
                  updateDraft((p) => ({...p, settings: {...p.settings, faviconUrl}}))
                }
              />

              <ImageUploadField
                label="Open Graph Social Share Image"
                suggestedSize="1200 × 630 px (1.91:1 social preview card)"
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
