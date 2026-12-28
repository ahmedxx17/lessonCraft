import { Search, Plus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import { useWorkspace } from '@/context/useWorkspace';
import OutlineTable from '@/components/outlines/OutlineTable';
import { Button, EmptyState, PageHeading } from '@/components/ui';
import { grades, subjects } from '../../../shared/lessonChoices.js';

import styles from './LibraryPage.module.css';

function matchesFilters(outline, { query, grade, subject }) {
  if (grade && String(outline.grade) !== grade) return false;
  if (subject && outline.subject !== subject) return false;
  const searchableText = [outline.title, outline.subject, ...outline.subtopics].join(' ').toLowerCase();
  return searchableText.includes(query);
}

function LibraryFilters({ query, grade, subject, onChange }) {
  return (
    <div className={styles.filters} role="group" aria-label="Filter outlines">
      <label>
        Search outlines
        <span className={styles.search}>
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            placeholder="Title, subject or subtopic"
            value={query}
            onChange={(event) => onChange('q', event.target.value)}
          />
        </span>
      </label>
      <label>
        Grade
        <select value={grade} onChange={(event) => onChange('grade', event.target.value)}>
          <option value="">All grades</option>
          {grades.map((option) => <option key={option} value={option}>Grade {option}</option>)}
        </select>
      </label>
      <label>
        Subject
        <select value={subject} onChange={(event) => onChange('subject', event.target.value)}>
          <option value="">All subjects</option>
          {subjects.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    </div>
  );
}

export default function LibraryPage() {
  const { outlines } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const grade = grades.find((value) => value === params.get('grade')) ?? '';
  const subject = subjects.find((value) => value === params.get('subject')) ?? '';
  const filters = { query: query.trim().toLowerCase(), grade, subject };
  const results = outlines.filter((outline) => matchesFilters(outline, filters));
  const hasFilters = Boolean(query || grade || subject);

  function changeFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  return (
    <>
      <PageHeading title="My Outlines" description="Find and reopen the lesson outlines saved to your account.">
        <Button to="/create">
          <Plus size={16} aria-hidden="true" />
          Create outline
        </Button>
      </PageHeading>
      <section className={styles.library} aria-label="Saved lesson outlines">
        {outlines.length ? (
          <>
            <LibraryFilters query={query} grade={grade} subject={subject} onChange={changeFilter} />
            <div className={styles.results}>
              <p role="status">
                {hasFilters
                  ? `${results.length} of ${outlines.length} outlines`
                  : `${outlines.length} saved ${outlines.length === 1 ? 'outline' : 'outlines'}`}
              </p>
              {hasFilters && (
                <button className={styles.clear} type="button" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </button>
              )}
            </div>
            {results.length ? <OutlineTable outlines={results} /> : (
              <EmptyState title="No matching outlines" description="Try another search or clear the filters." />
            )}
          </>
        ) : (
          <EmptyState
            title="No saved outlines yet"
            description="Create a lesson outline and it will appear here."
          />
        )}
      </section>
    </>
  );
}
