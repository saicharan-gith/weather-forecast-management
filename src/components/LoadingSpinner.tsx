import { Spinner } from '@fluentui/react-components';

interface LoadingSpinnerProps {
  label?: string;
}

export default function LoadingSpinner({ label = 'Loading data' }: LoadingSpinnerProps) {
  return (
    <div className="loading-state" role="status">
      <Spinner label={label} />
    </div>
  );
}
