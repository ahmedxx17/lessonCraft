export function formatDate(value) {
  const date = new Date(value);
  return date.toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(name) {
  const words = name.trim().split(' ');
  let initials = '';

  for (const word of words) {
    if (word !== '' && initials.length < 2) {
      initials += word[0];
    }
  }

  if (initials === '') return 'T';
  return initials.toUpperCase();
}
