import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText } from 'lucide-react';

import { formatDate } from '@/lib/format';
import { SubjectBadge } from '@/components/ui';

import styles from './OutlineTable.module.css';

function OutlineRow({ outline }) {
  const destination = `/outlines/${outline.id}`;
  return (
    <tr>
      <td>
        <Link to={destination} className={styles.title}>
          <span className={styles.fileIcon}>
            <FileText size={18} strokeWidth={1.5} />
          </span>
          <span>
            <strong>{outline.title}</strong>
            <small>{outline.subtopics.length} subtopics · Saved outline</small>
          </span>
        </Link>
      </td>
      <td>
        <SubjectBadge subject={outline.subject} />
      </td>
      <td>Grade {outline.grade}</td>
      <td>{outline.duration} min</td>
      <td className={styles.date}>{formatDate(outline.createdAt)}</td>
      <td>
        <div className={styles.actions}>
          <Link
            to={destination}
            aria-label={`Open ${outline.title}`}
            title="Open outline"
          >
            <ArrowUpRight size={17} strokeWidth={1.6} />
          </Link>
        </div>
      </td>
    </tr>
  );
}

export default function OutlineTable({ outlines }) {
  return (
    <div className={styles.scrollArea} role="region" aria-label="Outline table" tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">LESSON OUTLINE</th>
            <th scope="col">SUBJECT</th>
            <th scope="col">CLASS</th>
            <th scope="col">DURATION</th>
            <th scope="col">CREATED</th>
            <th scope="col">
              <span className={styles.srOnly}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {outlines.map((outline) => (
            <OutlineRow key={outline.id} outline={outline} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
