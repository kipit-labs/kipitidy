import { InstallCard } from 'kipitidy';

// The browser's offer, faked: without one the card renders nothing.
const offer = () => window.dispatchEvent(new Event('beforeinstallprompt', { cancelable: true }));

export const Prompt = () => (
  <div ref={() => void setTimeout(offer)} className="max-w-sm">
    <InstallCard
      title="Install the app"
      description="Open it from your home screen, full screen."
      iosDescription="In Safari, tap Share, then Add to Home Screen."
      installLabel="Install"
      failedLabel="Could not open the install prompt"
      dismissLabel="Hide"
    />
  </div>
);
