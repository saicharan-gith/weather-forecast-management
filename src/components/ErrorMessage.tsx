import { Button } from '@fluentui/react-components';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => Promise<void>;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="error-message" role="alert">
      <span>{message}</span>
      {onRetry && <Button appearance="subtle" onClick={() => void onRetry().catch(() => undefined)}>Try again</Button>}
    </div>
  );
}
