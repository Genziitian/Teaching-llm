'use client';

import { useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import CourseCard, { type CourseCardData } from '@/landing/components/CourseCard';
import { useSearchParams } from '@/landing/shims/router';
import { getCachedCoursesCatalog, loadCoursesCatalog } from '@/landing/lib/coursesList';
import { Mascot } from '@/landing/home-v3/Mascots';

export const FOUNDATION_SUB_TERMS = [
  {
    id: 'Term 1',
    name: 'TERM 1',
    subjects: ['MATH 1', 'ENG 1', 'STATS 1', 'CT'],
    subjectNames: ['Mathematics 1', 'English 1', 'Statistics 1', 'Computational Thinking'],
    desc: 'Foundational courses: Mathematics 1, English 1, Statistics 1, and Computational Thinking.'
  },
  {
    id: 'Term 2',
    name: 'TERM 2',
    subjects: ['MATH 2', 'ENG 2', 'STATS 2', 'PYTHON'],
    subjectNames: ['Mathematics 2', 'English 2', 'Statistics 2', 'Programming in Python'],
    desc: 'Foundational courses: Mathematics 2, English 2, Statistics 2, and Python Programming.'
  }
];

export function isCourseInSubTerm(course: CourseCardData, subTerm: string): boolean {
  if (!subTerm) return true;
  
  const tags = course.tags || [];
  const hasBothTags = tags.some(t => t.toLowerCase() === 'both' || t.toLowerCase() === 'both terms' || t.toLowerCase() === 'both') ||
    (tags.some(t => t.toLowerCase() === 'term 1') && tags.some(t => t.toLowerCase() === 'term 2'));
    
  if (hasBothTags) return true;

  const textToScan = [
    course.name || '',
    course.subject || '',
    course.description || '',
    ...tags,
  ].join(' ').toLowerCase();

  const isTerm1Only = textToScan.includes('term 1') || textToScan.includes('term1') || textToScan.includes('t1');
  const isTerm2Only = textToScan.includes('term 2') || textToScan.includes('term2') || textToScan.includes('t2');

  if (isTerm1Only && !isTerm2Only) {
    return subTerm === 'Term 1';
  }
  if (isTerm2Only && !isTerm1Only) {
    return subTerm === 'Term 2';
  }

  return true;
}

const levels = [
  { id: 'Qualifier', label: 'Qualifier' },
  { id: 'Re-attempt', label: 'Re-attempt' },
  { id: 'Foundation', label: 'Foundation' },
  { id: 'DIPLOMA', label: 'Diploma' },
];

export default function Courses() {
  const [catalog, setCatalog] = useState(getCachedCoursesCatalog);
  const [loading, setLoading] = useState(!catalog);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [params, setParams] = useSearchParams();

  useEffect(() => { void load(); }, []);

  async function load() {
    setLoading(true);
    setError(false);
    try {
      setCatalog(await loadCoursesCatalog());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  const courses = catalog?.courses ?? [];
  const availableLevels = levels.filter(({ id }) => courses.some(course => course.term === id));
  const requestedLevel = params.get('level') || '';
  const level = availableLevels.some(option => option.id === requestedLevel) ? requestedLevel : '';
  const terms = level === 'Foundation'
    ? FOUNDATION_SUB_TERMS.filter(term => courses.some(course => course.term === level && isCourseInSubTerm(course, term.id)))
    : [];
  const term = terms.find(option => option.id === params.get('term'))?.id ?? '';
  const exams = (catalog?.examVisibility[level] ?? []).filter(exam =>
    courses.some(course => course.term === level && isCourseInSubTerm(course, term) && course.exam_stages?.includes(exam))
  );
  const requestedExam = params.get('exam') || '';
  const exam = exams.includes(requestedExam) ? requestedExam : '';
  const search = query.trim().toLowerCase();
  const results = courses.filter(course =>
    (!level || course.term === level) &&
    (!term || isCourseInSubTerm(course, term)) &&
    (!exam || course.exam_stages?.includes(exam)) &&
    (!search || [course.name, course.subject, course.description, ...(course.bundleCourses ?? []).map(item => item.courseName)]
      .some(text => text?.toLowerCase().includes(search)))
  );

  function updateFilters(nextLevel: string, nextTerm = '', nextExam = '') {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries({ level: nextLevel, term: nextTerm, exam: nextExam })) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
  }

  function clearFilters() {
    setQuery('');
    updateFilters('');
  }

  return (
    <div className="site-catalog">
      <section className="site-catalog-hero">
        <div className="site-catalog-title">
          <h1>IITM BS courses <Mascot name="topper" size={46} /></h1>
          <p>Choose a course or bundle for your next term.</p>
        </div>
      </section>

      <section className="site-catalog-results" aria-labelledby="course-results-heading">
        <div className="site-catalog-filters">
          <div className="site-levels" role="group" aria-label="Program level">
            <button type="button" aria-pressed={!level} onClick={() => updateFilters('')}>All courses</button>
            {availableLevels.map(option => (
              <button key={option.id} type="button" aria-pressed={level === option.id} onClick={() => updateFilters(option.id)}>{option.label}</button>
            ))}
          </div>
          <div className="site-catalog-fields">
            <label className="site-course-search">
              <Search size={18} aria-hidden="true" />
              <input type="search" aria-label="Search courses" placeholder="Search courses" value={query} onChange={event => setQuery(event.target.value)} />
            </label>
            {terms.length > 0 && (
              <select aria-label="Foundation term" value={term} onChange={event => updateFilters(level, event.target.value)}>
                <option value="">All terms</option>
                {terms.map(option => <option key={option.id} value={option.id}>{option.id}</option>)}
              </select>
            )}
            {exams.length > 1 && (
              <select aria-label="Exam stage" value={exam} onChange={event => updateFilters(level, term, event.target.value)}>
                <option value="">All exams</option>
                {exams.map(option => <option key={option} value={option}>{option}</option>)}
              </select>
            )}
          </div>
        </div>

        <h2 id="course-results-heading" className="site-results-count" aria-live="polite">
          {loading ? 'Loading courses' : error ? 'Courses unavailable' : `${results.length} ${results.length === 1 ? 'course' : 'courses'}`}
        </h2>
        {loading ? (
          <Loader2 className="mx-auto my-12 animate-spin" aria-hidden="true" />
        ) : error ? (
          <div className="site-empty">
            <p>We couldn’t load the course catalog.</p>
            <button type="button" className="site-action" onClick={() => void load()}>Try again</button>
          </div>
        ) : results.length ? (
          <div className="site-course-grid">{results.map(course => <CourseCard key={course.id} course={course} />)}</div>
        ) : (
          <div className="site-empty">
            <p>{level || search ? 'No courses match your filters.' : 'No courses are available right now.'}</p>
            {(level || search) && <button type="button" className="site-action" onClick={clearFilters}>Clear filters</button>}
          </div>
        )}
      </section>
    </div>
  );
}
