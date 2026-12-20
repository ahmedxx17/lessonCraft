import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText } from 'lucide-react';

import { formatDate } from '../../lib/format';
import SubjectBadge from '../ui/SubjectBadge';

import styles from './OutlineTable.module.css';

export default function OutlineTable({ outlines }) {
  return (
    <div className={styles.scrollArea}>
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
            <tr key={outline.id}>
              <td>
                <Link to={`/outlines/${outline.id}`} className={styles.title}>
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
                    to={`/outlines/${outline.id}`}
                    aria-label={`Open ${outline.title}`}
                    title="Open outline"
                  >
                    <ArrowUpRight size={17} strokeWidth={1.6} />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
