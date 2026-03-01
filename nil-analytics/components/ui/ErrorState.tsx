interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-nil-card p-8 text-center">
      <p className="text-nil-red mb-2 font-medium">Failed to load data</p>
      <p className="text-sm text-nil-muted mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-lg bg-nil-green px-4 py-2 text-sm font-medium text-black hover:opacity-90 transition-opacity"
        >
          Retry
        </button>
      )}
    </div>
  );
}
