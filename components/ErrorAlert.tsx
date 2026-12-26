interface ErrorAlertProps {
  message: string;
  onClose: () => void;
}

export default function ErrorAlert({ message, onClose }: ErrorAlertProps) {
  return (
    <div
      className="relative flex items-center justify-between gap-3 rounded border border-red-400 bg-red-100 p-3 px-4 text-red-700"
      role="alert"
    >
      <span>
        <strong className="font-bold">Error! </strong>
        {message}
      </span>
      <button
        type="button"
        aria-label="Dismiss error"
        className="text-xl leading-none"
        onClick={onClose}
      >
        &times;
      </button>
    </div>
  );
}
