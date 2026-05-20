import { useRelativeTime } from '../../utils/relativeTime';

interface RelativeTimeProps {
  timestamp: number;
  className?: string;
  title?: string;
}

export function RelativeTime({ timestamp, className, title }: RelativeTimeProps) {
  const text = useRelativeTime(timestamp);
  const absolute = new Date(timestamp).toLocaleString();
  return (
    <time
      className={className}
      dateTime={new Date(timestamp).toISOString()}
      title={title ?? absolute}
    >
      {text}
    </time>
  );
}
