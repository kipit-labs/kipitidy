import { FilePicker } from 'kipitidy';

const noop = () => {};

export const Zone = () => (
  <FilePicker
    className="w-full max-w-md"
    multiple
    onFiles={noop}
    title="Drop files here"
    overTitle="Release to upload"
    hint="Up to 15 GB each. An upload cut short picks up where it stopped."
    buttonLabel="Choose files"
  />
);
export const FieldEmpty = () => (
  <FilePicker variant="field" className="w-72" label="GPX file" placeholder="Choose or drop" accept=".gpx" onFiles={noop} />
);
export const FieldPicked = () => (
  <FilePicker
    variant="field"
    className="w-72"
    label="GPX file"
    placeholder="Choose or drop"
    value={new File([new Uint8Array(184000)], 'ridge-loop.gpx')}
    onFiles={noop}
    onClear={noop}
    clearLabel="Remove ridge-loop.gpx"
  />
);
export const FieldInvalid = () => (
  <FilePicker
    variant="field"
    className="w-72"
    label="GPX file"
    placeholder="Choose or drop"
    aria-invalid
    description="Not a GPX file. Choose a .gpx."
    onFiles={noop}
  />
);
