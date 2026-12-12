'use client';
import { useState, useEffect } from 'react';
import { useParams, Link } from '@/landing/shims/router';
import { ChevronLeft, FileText, ClipboardList, Wrench, Video, ExternalLink } from 'lucide-react';
import { Mascot } from '@/landing/home-v3/Mascots';
import styles from './resource-detail.module.css';
import { staticNotes } from '@/landing/data/staticNotes';

interface Resource {
    id: number | string;
    level: string;
    subject: string;
    resource_type: string;
    sub_type: string;
    title: string;
    description: string;
    url: string;
}

const tabConfig = [
    { key: 'note', label: 'Study Notes', icon: FileText },
    { key: 'pyq', label: 'PYQs', icon: ClipboardList },
    { key: 'video', label: 'Videos', icon: Video },
    { key: 'tool', label: 'Tools', icon: Wrench },
];

export default function ResourceDetail() {
    const { level, subject } = useParams<{ level: string; subject: string }>();
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('note');

    const decodedLevel = level || '';
    const decodedSubject = subject || '';

    useEffect(() => {
        const request = new AbortController();
        window.scrollTo({ top: 0, behavior: 'instant' });
        setLoading(true);
        setActiveTab('note');
        // Static notes for this level+subject (e.g., Foundation notes hardcoded in src/data)
        const staticForThis: Resource[] = staticNotes.filter(
            n => n.level === decodedLevel && n.subject === decodedSubject
        );

        fetch(`/api/site/resources?level=${encodeURIComponent(decodedLevel)}&subject=${encodeURIComponent(decodedSubject)}`, { signal: request.signal })
            .then(res => {
                if (!res.ok) throw new Error('Could not load resources');
                return res.json();
            })
            .then(data => {
                if (request.signal.aborted) return;
                const apiData: Resource[] = Array.isArray(data) ? data : [];
                // Merge: keep API results, append static entries whose URL isn't already in the API set
                const apiUrls = new Set(apiData.map(r => r.url));
                const merged = [...apiData, ...staticForThis.filter(s => !apiUrls.has(s.url))];
                setResources(merged);
                setLoading(false);

                const types = new Set(merged.map(r => r.resource_type));
                if (types.size > 0) {
                    const first = tabConfig.find(t => types.has(t.key));
                    if (first) setActiveTab(first.key);
                }
            })
            .catch(() => {
                if (request.signal.aborted) return;
                // API failed — still show static fallback so users see something
                setResources(staticForThis);
                if (staticForThis.length > 0) setActiveTab('note');
                setLoading(false);
            });
        return () => request.abort();
    }, [decodedLevel, decodedSubject]);

    const currentTabResources = resources.filter(r => r.resource_type === activeTab);
    const currentTabConfig = tabConfig.find(t => t.key === activeTab)!;

    // For PYQs, group by sub_type
    const pyqGroups: Record<string, Resource[]> = {};
    if (activeTab === 'pyq') {
        currentTabResources.forEach(r => {
            const key = r.sub_type || 'General';
            if (!pyqGroups[key]) pyqGroups[key] = [];
            pyqGroups[key].push(r);
        });
    }

    // Count per tab
    const tabCounts = tabConfig.map(t => ({
        ...t,
        count: resources.filter(r => r.resource_type === t.key).length,
    }));

    const groups = activeTab === 'pyq' ? Object.entries(pyqGroups) : [['', currentTabResources] as const];

    return (
        <div className={styles.page}>
            <section className={styles.frame}>
                <div className={styles.hero}>
                    <Link to="/resources" className={styles.back}><ChevronLeft size={16} /> All resources</Link>
                    <p className={styles.level}>{decodedLevel}</p>
                    <h1>{decodedSubject} <Mascot name="doodle" size={52} /></h1>
                    <p>{loading ? 'Loading resources…' : `${resources.length} study resource${resources.length === 1 ? '' : 's'}`}</p>
                </div>
            </section>
            <section className={styles.library} aria-label="Subject library" aria-busy={loading}>
                <div className={styles.filters} role="group" aria-label="Resource type">
                    {tabCounts.map(tab => (
                        <button key={tab.key} type="button" aria-pressed={activeTab === tab.key}
                            onClick={() => setActiveTab(tab.key)}>
                            <tab.icon size={17} /> {tab.label}{!loading && <small>{tab.count}</small>}
                        </button>
                    ))}
                </div>
                {!loading && <h2>{currentTabConfig.label}</h2>}
                {loading ? <p role="status">Loading the library…</p> : currentTabResources.length === 0 ? (
                    <div className={styles.empty}>No {currentTabConfig.label.toLowerCase()} available for {decodedSubject} yet.</div>
                ) : groups.map(([name, items]) => (
                    <div key={name}>
                        {name && <h3 className={styles.group}>{name}</h3>}
                        <div className={styles.grid}>{items.map(item => (
                            <a key={item.id} className={styles.resource} href={item.url} target="_blank" rel="noopener noreferrer">
                                <span className={styles.icon}><currentTabConfig.icon size={21} /></span>
                                <div><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</div>
                                <ExternalLink size={16} aria-label="Opens in a new tab" />
                            </a>
                        ))}</div>
                    </div>
                ))}
            </section>
        </div>
    );
}
