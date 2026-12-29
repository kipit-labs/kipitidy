import { OtpInput } from 'kipitidy';

const noop = () => {};

export const Empty = () => <OtpInput className="w-80" label="Code" value="" onValueChange={noop} description="6 digits from the app." />;
export const Typing = () => <OtpInput className="w-80" label="Code" value="123" onValueChange={noop} autoFocus />;
export const WithError = () => <OtpInput className="w-80" label="Code" value="123456" onValueChange={noop} error="Wrong code." />;
