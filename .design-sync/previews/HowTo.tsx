import { HowTo } from 'kipitidy';

export const Default = () => (
  <HowTo
    className="w-96"
    label="How do I set up Google?"
    steps={[
      { title: 'Create an OAuth client', text: 'Credentials › Create credentials › OAuth client ID.', link: { href: 'https://example.com', label: 'Open credentials' } },
      { title: 'Add the redirect URI', text: 'Under Authorized redirect URIs.', copy: 'https://id.example.com/callback' },
      { title: 'Copy the client ID and secret', text: 'Shown once the client is created.' },
    ]}
  />
);
