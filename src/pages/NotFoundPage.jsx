import EmptyState from '../components/ui/EmptyState';

export default function NotFoundPage() {
  return (
    <EmptyState
      title="A little off the lesson plan."
      description="We couldn’t find this page. Your workspace is just a click away."
      actionTo="/"
      actionLabel="Back to overview"
    />
  );
}
