import { UploadRow } from 'kipitidy';
import { Film } from 'lucide-react';

const noop = () => {};

export const States = () => (
  <div className="w-full max-w-lg divide-y rounded-xl border">
    <UploadRow name="Concert, full set.mkv" icon={<Film />} state="uploading" progress={62} status="6.1 of 9.8 GB · 48 MB/s · 1 min left" onPause={noop} onCancel={noop} />
    <UploadRow name="Family dinner.mp4" icon={<Film />} state="paused" progress={35} status="Paused at 1.2 of 3.4 GB" onResume={noop} onCancel={noop} />
    <UploadRow name="Lake house tour.mp4" icon={<Film />} state="failed" progress={48} status="Connection lost. Retry goes on from there." onRetry={noop} onCancel={noop} />
    <UploadRow name="Summer trip 2026.mp4" icon={<Film />} state="done" progress={100} status="9.8 GB · added to the library" onCancel={noop} />
  </div>
);
