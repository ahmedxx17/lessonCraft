import { Link } from 'react-router-dom';

import styles from './Button.module.css';

export default function Button({
  children,
  to,
  variant = 'primary',
  size = 'normal',
  className = '',
  type = 'button',
  onClick,
  disabled = false,
  state,
  descriptionId,
}) {
  const sizeClass = size === 'small' ? styles.small : '';
  const buttonClass = `${styles.button} ${styles[variant]} ${sizeClass} ${className}`;

  if (to) {
    return (
      <Link to={to} state={state} className={buttonClass} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type={type}
      className={buttonClass}
      onClick={onClick}
      disabled={disabled}
      aria-describedby={descriptionId}
    >
      {children}
    </button>
  );
}
