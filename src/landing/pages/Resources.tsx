'use client';
import { Share, ChevronRight, X, ClipboardList, FileText, Calculator, TrendingUp, BookOpen, Search, ArrowRight, ArrowUpRight, ListChecks, Loader2, Scale } from 'lucide-react';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from '@/landing/shims/router';
import { staticNotes } from '@/landing/data/staticNotes';
import BookletShelf from '@/landing/components/booklet/BookletShelf';
import { Mascot, MascotSprite } from '@/landing/home-v3/Mascots';
import { Frame, useReveal } from '@/landing/home-v3/HomeV3';
import s from '@/landing/home-v3/home-v3.module.css';
import r from './resources.module.css';

const levels = ["Qualifier", "Foundation", "Diploma"] as const;

const levelSubjects: Record<string, string[]> = {
  Qualifier: ["Maths 1", "Stats 1", "CT", "English 1"],
  Foundation: ["Maths 1", "Stats 1", "Maths 2", "Stats 2", "English 1", "English 2", "Python", "CT"],
  Diploma: ["MLF", "BDM", "MLT", "MLP", "TDS", "DBMS", "Java", "PDSA", "MAD 1", "MAD 2", "BA", "Deep Learning & Gen AI", "System Commands"],
};

const allSubjects = Array.from(new Set(Object.values(levelSubjects).flat())).filter(Boolean);

type TabKey = 'notes' | 'pyqs' | 'booklet' | 'tools' | 'dates' | 'updates';

interface PYQResource {
  id: number | string;
  level: string;
  subject: string;
  resource_type: string;
  sub_type: string;
  title: string;
  description: string;
  url: string;
}

const subjectHref = (level: string, subject: string) =>
  `/resources/${encodeURIComponent(level)}/${encodeURIComponent(subject)}`;

const POPULAR: [string, string][] = [
  ['Foundation', 'Maths 2'],
  ['Foundation', 'Stats 2'],
  ['Foundation', 'Python'],
  ['Qualifier', 'CT'],
  ['Diploma', 'MLF'],
  ['Diploma', 'DBMS'],
];

const TABS: { key: TabKey; label: string; icon: typeof FileText }[] = [
  { key: 'notes', label: 'Notes', icon: FileText },
  { key: 'pyqs', label: 'PYQs', icon: ClipboardList },
  { key: 'booklet', label: 'Booklets', icon: BookOpen },
  { key: 'tools', label: 'Tools', icon: Calculator },
];

const TILES: { key: string; title: string; note: string; tone: string; icon: typeof FileText; href?: string }[] = [
  { key: 'notes', title: 'Notes', note: 'Week by week', tone: 'lime', icon: FileText },
  { key: 'pyqs', title: 'PYQs', note: 'Past papers', tone: 'coral', icon: ClipboardList },
  { key: 'ga', title: 'Graded assignments', note: 'Week 1 to 12', tone: 'cobalt', icon: ListChecks, href: '/graded-assignment' },
  { key: 'booklet', title: 'Booklets', note: 'Printable sets', tone: 'paper', icon: BookOpen },
  { key: 'tools', title: 'Tools', note: 'CGPA and grades', tone: 'ink', icon: Calculator },
];

const NB_TONES = ['lime', 'cobalt', 'coral', 'paper'] as const;

const TOOLS = [
  { href: '/tools/cgpa-calculator', title: 'CGPA / SGPA ledger', body: 'Log each term’s grades and watch your CGPA and percentage update.', icon: Calculator, tone: 'lime' },
  { href: '/tools/grade-predictor', title: 'Grade predictor', body: 'Enter quiz and PE marks to see the final-exam score you need for each grade.', icon: TrendingUp, tone: 'coral' },
  { href: '/tools/grading-scale', title: 'Grading scale', body: 'Grade bands and points for every IITM BS course, in one table.', icon: Scale, tone: 'cobalt' },
];

// Squash case and spaces so “maths2” finds “Maths 2”.
const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, '');

export default function Resources() {
  const [copied, setCopied] = useState(false);
  // Active tab lives in the URL (?tab=booklet) so the navbar can link straight to a tab
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: TabKey = (['notes', 'pyqs', 'booklet', 'tools'] as const).includes(tabParam as any) ? (tabParam as TabKey) : 'notes';
  const setActiveTab = (tab: TabKey) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'notes') next.delete('tab'); else next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  useReveal();

  // Notes and PYQ counts per level + subject, from the bundled list.
  const counts = useMemo(() => {
    const m: Record<string, { notes: number; pyqs: number }> = {};
    for (const n of staticNotes) {
      const k = `${n.level}|${n.subject}`;
      m[k] ??= { notes: 0, pyqs: 0 };
      if (n.resource_type === 'note') m[k].notes += 1;
      if (n.resource_type === 'pyq') m[k].pyqs += 1;
    }
    return m;
  }, []);
  const totals = useMemo(
    () => ({
      notes: staticNotes.filter((n) => n.resource_type === 'note').length,
      pyqs: staticNotes.filter((n) => n.resource_type === 'pyq').length,
    }),
    [],
  );
  const countLabel = (level: string, subject: string) => {
    const c = counts[`${level}|${subject}`];
    if (!c) return '';
    return [c.notes ? `${c.notes} notes` : '', c.pyqs ? `${c.pyqs} PYQs` : ''].filter(Boolean).join(' · ');
  };
  const searchHits = useMemo(() => {
    const q = norm(query);
    if (!q) return [];
    return levels
      .flatMap((level) => levelSubjects[level].map((subject) => ({ level, subject })))
      .filter((h) => norm(h.subject).includes(q))
      .slice(0, 8);
  }, [query]);
  const openTab = (tab: TabKey) => {
    setActiveTab(tab);
    document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // PYQ state
  const [pyqLevel, setPyqLevel] = useState<string>("Foundation");
  const [pyqSubject, setPyqSubject] = useState<string | null>(null);
  const [pyqExam, setPyqExam] = useState<string | null>(null);
  const [pyqResources, setPyqResources] = useState<PYQResource[]>([]);
  const [pyqLoading, setPyqLoading] = useState(false);
  const [availableExamTypes, setAvailableExamTypes] = useState<string[]>([]);

  // Gate popup state
  const [showGate, setShowGate] = useState(false);
  const [gateSubmitting, setGateSubmitting] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Check localStorage for access on mount
  useEffect(() => {
    // Temporarily disabled for now based on user request
    // const access = localStorage.getItem('resource_access');
    // if (access) {
    //   setHasAccess(true);
    // } else {
    //   setShowGate(true);
    // }
    setHasAccess(true);
    setShowGate(false);
  }, []);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hold the full set of PYQs (API + static merged) for the current level+subject.
  // Exam-type filtering happens in render so changing pyqExam doesn't refetch.
  const [allPyqResources, setAllPyqResources] = useState<PYQResource[]>([]);

  // Fetch + merge PYQ resources when level+subject change
  useEffect(() => {
    if (activeTab !== 'pyqs' || !pyqSubject) {
      setAllPyqResources([]);
      setAvailableExamTypes([]);
      return;
    }

    const staticPyqs = staticNotes.filter(
      n => n.level === pyqLevel && n.subject === pyqSubject && n.resource_type === 'pyq'
    ) as PYQResource[];

    setPyqLoading(true);
    fetch(`/api/site/resources?level=${encodeURIComponent(pyqLevel)}&subject=${encodeURIComponent(pyqSubject)}&type=pyq`)
      .then(r => r.json())
      .then(data => {
        const apiData: PYQResource[] = Array.isArray(data) ? data : [];
        const apiUrls = new Set(apiData.map(r => r.url));
        const merged = [...apiData, ...staticPyqs.filter(s => !apiUrls.has(s.url))];
        setAllPyqResources(merged);

        const order = ["Qualifier Exam", "Quiz 1", "Quiz 2", "End Term", "OPPE 1", "OPPE 2"];
        const types = Array.from(new Set(merged.map(r => r.sub_type).filter(Boolean)));
        types.sort((a, b) => order.indexOf(a) - order.indexOf(b));
        setAvailableExamTypes(types);

        // Reset exam filter if it's no longer valid for this subject
        if (pyqExam && !types.includes(pyqExam)) setPyqExam(null);
        setPyqLoading(false);
      })
      .catch(() => {
        // API failed - still show static PYQs so users see something
        setAllPyqResources(staticPyqs);
        const order = ["Qualifier Exam", "Quiz 1", "Quiz 2", "End Term", "OPPE 1", "OPPE 2"];
        const types = Array.from(new Set(staticPyqs.map(r => r.sub_type).filter(Boolean)));
        types.sort((a, b) => order.indexOf(a) - order.indexOf(b));
        setAvailableExamTypes(types);
        if (pyqExam && !types.includes(pyqExam)) setPyqExam(null);
        setPyqLoading(false);
      });
  }, [activeTab, pyqLevel, pyqSubject]);

  // Apply exam-type filter client-side
  useEffect(() => {
    setPyqResources(pyqExam ? allPyqResources.filter(r => r.sub_type === pyqExam) : allPyqResources);
  }, [pyqExam, allPyqResources]);

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const handleLevelSelect = (level: string) => {
    setSelectedLevel(level);
    setSelectedSubject(null);
    setOpenDropdown(null);
  };

  const handleSubjectSelect = (subject: string) => {
    setSelectedSubject(subject);
    setOpenDropdown(null);
  };

  const clearFilters = () => { setSelectedLevel(null); setSelectedSubject(null); };

  const availableSubjects = selectedLevel ? levelSubjects[selectedLevel] : allSubjects;
  const filteredLevels = selectedLevel ? (["Qualifier", "Foundation", "Diploma"] as const).filter((l) => l === selectedLevel) : (["Qualifier", "Foundation", "Diploma"] as const);

  const pyqSubjects = levelSubjects[pyqLevel] || [];

  const handleGateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateSubmitting(true);
    const supabaseUrl = process.env.NEXT_PUBLIC_STOREFRONT_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_STOREFRONT_SUPABASE_ANON_KEY || '';
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const params = new URLSearchParams(window.location.search);

    const payload = new URLSearchParams();
    payload.append('form_type', 'Resource Gate');
    payload.append('name', formData.get('entry.name') as string);
    payload.append('email', formData.get('entry.email') as string);
    payload.append('phone', formData.get('entry.phone') as string);
    payload.append('level', formData.get('entry.level') as string);
    payload.append('utm_source', params.get('utm_source') || 'direct');
    payload.append('utm_medium', params.get('utm_medium') || 'organic');
    payload.append('utm_campaign', params.get('utm_campaign') || 'none');

    try {
      // Replace YOUR_SCRIPT_URL with your Google Apps Script Web App URL
      await fetch('https://script.google.com/macros/s/AKfycbysGFbxo9r41D5kMnKmO90rr9u_mzn5aBuhZG6AFvRZOhDtFJ9dclTHgJJqdcBNS-Ny/exec', {
        method: 'POST',
        mode: 'no-cors',
        body: payload
      });
    } catch { /* no-cors ignores response */ }

    localStorage.setItem('resource_access', JSON.stringify({
      razorpay_key: process.env.NEXT_PUBLIC_STOREFRONT_RAZORPAY_KEY_ID,
      email: formData.get('entry.email'),
      phone: formData.get('entry.phone'),
      level: formData.get('entry.level'),
      timestamp: new Date().toISOString()
    }));
    setGateSubmitting(false);
    setHasAccess(true);
    setShowGate(false);
  };

  return (
    <div className={`${s.page} ${r.res}`}>
      <MascotSprite />

      {/* ====== GATE POPUP ====== */}
      {showGate && !hasAccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-[3px] border-[#0b1120] rounded-xl p-6 lg:p-8 max-w-lg w-full shadow-[10px_10px_0px_#10b981] relative animate-[fadeIn_0.3s_ease-out]">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#eef2ff] border-[3px] border-[#0b1120] mb-3 shadow-[3px_3px_0px_#0b1120]">
                <span className="text-2xl">📚</span>
              </div>
              <h2 className="text-xl lg:text-2xl font-black text-[#0b1120] mb-1.5">Access Free Resources</h2>
              <p className="text-gray-500 font-medium text-xs">Please fill this form to continue to the resource page</p>
            </div>

            <form onSubmit={handleGateSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[#0b1120] text-xs">Full Name *</label>
                <input
                  name="entry.name"
                  type="text"
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border-[3px] border-[#0b1120] text-[#0b1120] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#10b981] transition-colors font-medium text-sm"
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[#0b1120] text-xs">Email Address *</label>
                <input
                  name="entry.email"
                  type="email"
                  placeholder="your@email.com"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border-[3px] border-[#0b1120] text-[#0b1120] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#10b981] transition-colors font-medium text-sm"
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[#0b1120] text-xs">WhatsApp / Phone Number *</label>
                <div className="flex gap-3">
                  <div className="w-14 px-2 py-2 rounded-xl bg-gray-100 border-[3px] border-[#0b1120] text-[#0b1120] font-bold flex items-center justify-center shrink-0 text-xs">
                    +91
                  </div>
                  <input
                    name="entry.phone"
                    type="tel"
                    placeholder="98765 43210"
                    className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border-[3px] border-[#0b1120] text-[#0b1120] placeholder-gray-400 focus:outline-none focus:bg-white focus:border-[#10b981] transition-colors font-medium text-sm"
                    required
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[#0b1120] text-xs">Your Level *</label>
                <select
                  name="entry.level"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border-[3px] border-[#0b1120] text-[#0b1120] focus:outline-none focus:bg-white focus:border-[#10b981] transition-colors font-medium appearance-none cursor-pointer text-sm"
                  required
                >
                  <option value="">Select your level</option>
                  <option value="Qualifier">Qualifier</option>
                  <option value="Foundation">Foundation</option>
                  <option value="Diploma">Diploma</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={gateSubmitting}
                className="w-full py-2.5 bg-[#10b981] text-white rounded-xl font-black text-sm border-[3px] border-[#0b1120] shadow-[4px_4px_0px_#0b1120] hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_#0b1120] transition-all mt-1 disabled:opacity-60"
              >
                {gateSubmitting ? '⏳ Submitting...' : '🚀 Continue to Resources'}
              </button>
              <p className="text-center text-xs font-medium text-gray-400 mt-1">
                Your data is safe with us. We only use it to send you relevant updates.
              </p>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Hero: search first ---------- */}
      <Frame tone="cobalt" next={{ label: 'Browse everything', tone: 'lime', href: '#browse' }}>
        <div className={`${s.hero} ${r.hero}`}>
          <span className={s.kicker}>Free for every IITM BS student</span>
          <h1 className={`${s.h1} ${r.h1}`}>
            Notes, PYQs and tools. <Mascot name="doodle" className={s.inline} /> All in one place.
          </h1>
          <p className={s.lead}>Pick a subject and get its notes, past papers and booklets, from Qualifier to Diploma.</p>

          <div className={r.search} role="search">
            <Search size={20} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a subject, e.g. Maths 2, Python, MLF"
              aria-label="Search a subject"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
            {query.trim() && (
              <div className={r.results}>
                {searchHits.length === 0 ? (
                  <p className={r.noHit}>No subject matches “{query}”. Try a shorter name, like “Stats”.</p>
                ) : (
                  searchHits.map((h) => (
                    <Link key={h.level + h.subject} to={subjectHref(h.level, h.subject)} className={r.hit}>
                      <b>{h.subject}</b>
                      <span>{h.level}</span>
                      <em>{countLabel(h.level, h.subject)}</em>
                      <ChevronRight size={16} />
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          <div className={r.popular}>
            <span>Popular:</span>
            {POPULAR.map(([lv, sub]) => (
              <Link key={lv + sub} to={subjectHref(lv, sub)} className={r.chip}>
                {sub}
              </Link>
            ))}
          </div>

          <div className={r.tiles}>
            {TILES.map((t) =>
              t.href ? (
                <Link key={t.key} to={t.href} className={`${r.tile} ${r[`tile_${t.tone}`]}`}>
                  <span className={r.tileIcon}><t.icon size={20} /></span>
                  <ArrowUpRight size={18} className={r.tileGo} />
                  <b>{t.title}</b>
                  <span className={r.tileNote}>{t.note}</span>
                </Link>
              ) : (
                <button key={t.key} type="button" onClick={() => openTab(t.key as TabKey)} className={`${r.tile} ${r[`tile_${t.tone}`]}`}>
                  <span className={r.tileIcon}><t.icon size={20} /></span>
                  <ArrowRight size={18} className={r.tileGo} />
                  <b>{t.title}</b>
                  <span className={r.tileNote}>{t.key === 'notes' ? `${totals.notes}+ files` : t.key === 'pyqs' ? `${totals.pyqs}+ papers` : t.note}</span>
                </button>
              ),
            )}
          </div>
        </div>
      </Frame>

      {/* ---------- Browser ---------- */}
      <Frame id="browse" tone="lime" next={{ label: 'Learn it live', tone: 'ink', href: '#live' }}>
        <div className={r.browse}>
          <div className={r.tabBar} role="tablist" aria-label="Resource type">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={activeTab === t.key}
                onClick={() => setActiveTab(t.key)}
                className={`${r.tab} ${activeTab === t.key ? r.tabOn : ''}`}
              >
                <t.icon size={16} /> {t.label}
              </button>
            ))}
            <Link to="/graded-assignment" className={r.tab}>
              <ListChecks size={16} /> Graded assignments <ArrowUpRight size={14} />
            </Link>
            <button type="button" onClick={handleShare} className={`${r.tab} ${r.share}`}>
              <Share size={15} /> {copied ? 'Link copied' : 'Share'}
            </button>
          </div>

          {/* ====== NOTES ====== */}
          {activeTab === 'notes' && (
            <div className={r.panel}>
              <div className={r.panelHead}>
                <div>
                  <h2 className={r.h2}>Study notes by subject</h2>
                  <p className={r.note}>Week-by-week notes from students who cleared the course, plus the official e-books.</p>
                </div>
                <div className={r.seg} role="group" aria-label="Level">
                  {(['All', ...levels] as const).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      aria-pressed={(selectedLevel ?? 'All') === lv}
                      onClick={() => setSelectedLevel(lv === 'All' ? null : lv)}
                      className={(selectedLevel ?? 'All') === lv ? r.segOn : ''}
                    >
                      {lv}
                    </button>
                  ))}
                </div>
              </div>

              {filteredLevels.map((level) => (
                <section key={level} className={r.levelBlock}>
                  <h3 className={r.levelTitle}>
                    {level} <span>{levelSubjects[level].length} subjects</span>
                  </h3>
                  <div className={r.subjects}>
                    {levelSubjects[level].map((subj, i) => {
                      const c = counts[`${level}|${subj}`];
                      return (
                        <Link
                          key={subj}
                          to={subjectHref(level, subj)}
                          className={`${r.nb} ${r[`nb_${NB_TONES[i % NB_TONES.length]}`]}`}
                          style={{ ['--i' as string]: i }}
                        >
                          <span className={r.nbSheets} aria-hidden><i /><i /></span>
                          <span className={r.nbFront}>
                            <span className={r.nbTab}>{level}</span>
                            <span className={r.nbHead}>
                              <FileText size={14} /> Notes
                            </span>
                            <b>{subj}</b>
                            <span className={r.nbLines} aria-hidden><i /><i /><i /></span>
                            <span className={r.meta}>
                              {c?.notes ? <i>{c.notes} notes</i> : null}
                              {c?.pyqs ? <i className={r.metaPyq}>{c.pyqs} PYQs</i> : null}
                              {!c?.notes && !c?.pyqs ? <i className={r.metaSoon}>Open</i> : null}
                            </span>
                            <span className={r.nbGo}><ArrowUpRight size={16} /></span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* ====== PYQs ====== */}
          {activeTab === 'pyqs' && (
            <div className={r.panel}>
              <div className={r.panelHead}>
                <div>
                  <h2 className={r.h2}>Previous year papers</h2>
                  <p className={r.note}>Pick a level and a subject. Papers open in a new tab.</p>
                </div>
              </div>

              <div className={r.steps}>
                <div className={r.stepRow}>
                  <span className={r.stepNum}>1</span>
                  <span className={r.stepLabel}>Level</span>
                  <div className={r.chips}>
                    {levels.map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        aria-pressed={pyqLevel === lv}
                        onClick={() => { setPyqLevel(lv); setPyqSubject(null); setPyqExam(null); }}
                        className={`${r.chip} ${pyqLevel === lv ? r.chipOn : ''}`}
                      >
                        {lv}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={r.stepRow}>
                  <span className={`${r.stepNum} ${pyqLevel ? r.stepDone : ''}`}>2</span>
                  <span className={r.stepLabel}>Subject</span>
                  <div className={r.chips}>
                    {pyqSubjects.map((subj) => (
                      <button
                        key={subj}
                        type="button"
                        aria-pressed={pyqSubject === subj}
                        onClick={() => { setPyqSubject(subj); setPyqExam(null); }}
                        className={`${r.chip} ${pyqSubject === subj ? r.chipOn : ''}`}
                      >
                        {subj}
                      </button>
                    ))}
                  </div>
                </div>
                {pyqSubject && availableExamTypes.length > 1 && (
                  <div className={r.stepRow}>
                    <span className={r.stepNum}>3</span>
                    <span className={r.stepLabel}>Exam</span>
                    <div className={r.chips}>
                      <button type="button" aria-pressed={pyqExam === null} onClick={() => setPyqExam(null)} className={`${r.chip} ${pyqExam === null ? r.chipOn : ''}`}>
                        All
                      </button>
                      {availableExamTypes.map((ex) => (
                        <button key={ex} type="button" aria-pressed={pyqExam === ex} onClick={() => setPyqExam(ex)} className={`${r.chip} ${pyqExam === ex ? r.chipOn : ''}`}>
                          {ex}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {!pyqSubject ? (
                <div className={r.empty}>
                  <Mascot name="topper" size={64} />
                  <h3>Pick a subject to see its papers</h3>
                  <p>Qualifier exam, Quiz 1, Quiz 2, End Term and OPPE papers, where available.</p>
                </div>
              ) : pyqLoading ? (
                <div className={r.empty}>
                  <Loader2 size={28} className={r.spin} />
                  <p>Loading papers…</p>
                </div>
              ) : pyqResources.length === 0 ? (
                <div className={r.empty}>
                  <Mascot name="gz" size={64} />
                  <h3>No papers yet for {pyqSubject}</h3>
                  <p>We add papers after every exam. Check back soon, or try another exam type.</p>
                </div>
              ) : (
                <>
                  <p className={r.count}>
                    {pyqResources.length} {pyqResources.length === 1 ? 'paper' : 'papers'} · {pyqLevel} · {pyqSubject}
                    {pyqExam ? ` · ${pyqExam}` : ''}
                  </p>
                  <div className={r.files}>
                    {pyqResources.map((res, i) => (
                      <a
                        key={res.id}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={r.qp}
                        style={{ ['--i' as string]: Math.min(i, 11) }}
                      >
                        <span className={r.qpBack} aria-hidden />
                        <span className={r.qpFront}>
                          <span className={r.qpTop}>
                            <span>{res.sub_type || 'Paper'}</span>
                            <span>{pyqSubject}</span>
                          </span>
                          <b>{res.title}</b>
                          {res.description && <span className={r.qpDesc}>{res.description}</span>}
                          <span className={r.qpLines} aria-hidden>
                            <i>Q1</i><i>Q2</i><i>Q3</i>
                          </span>
                          <span className={r.qpFoot}>
                            Open paper <ArrowUpRight size={15} />
                          </span>
                        </span>
                        <span className={r.qpStamp} aria-hidden>PYQ</span>
                      </a>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ====== BOOKLET ====== */}
          {activeTab === 'booklet' && (
            <div className={`${r.panel} ${r.booklet}`}>
              <BookletShelf />
            </div>
          )}

          {/* ====== TOOLS ====== */}
          {activeTab === 'tools' && (
            <div className={r.panel}>
              <div className={r.panelHead}>
                <div>
                  <h2 className={r.h2}>Free tools</h2>
                  <p className={r.note}>Everything runs in your browser. No sign-up needed to try them.</p>
                </div>
              </div>
              <div className={r.toolGrid}>
                {TOOLS.map((t) => (
                  <Link key={t.href} to={t.href} className={`${s.card} ${r.tool}`}>
                    <span className={`${r.toolIcon} ${r[`tile_${t.tone}`]}`}>
                      <t.icon size={22} />
                    </span>
                    <h3>{t.title}</h3>
                    <p>{t.body}</p>
                    <span className={r.toolGo}>
                      Open <ArrowRight size={15} />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </Frame>

      {/* ---------- Learn live ---------- */}
      <Frame id="live" tone="ink" last>
        <div className={r.live}>
          <Mascot name="spark" size={72} className={s.hop} />
          <h2 className={s.h2}>Notes help. A teacher helps more.</h2>
          <p className={s.sub}>Live classes, doubt sessions and topic-wise PYQ practice for every subject on this page.</p>
          <div className={s.ctas}>
            <Link to="/explore/courses" className={`${s.pill} ${s.pillLime} ${s.pillLg}`}>
              Explore courses <ArrowRight size={16} />
            </Link>
            <Link to="/one-to-one" className={`${s.pill} ${s.pillLg}`}>
              Try 1:1 teaching
            </Link>
          </div>
        </div>
      </Frame>
    </div>
  );
}
