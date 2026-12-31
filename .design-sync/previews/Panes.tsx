import { Panes, paneColumns } from 'kipitidy';

const files = { split: 'row', ratio: 0.6, first: { id: 1, value: 'Notes' }, second: { split: 'column', ratio: 0.5, first: { id: 2, value: 'Preview' }, second: { id: 3, value: 'Comments' } } } as const;
const props = { onLayoutChange: () => {}, paneLabel: (name: string) => name, newValue: (name: string) => name, className: 'h-80' };

export const Default = () => <Panes {...props} layout={files}>{({ value }) => <p className="p-3 text-sm text-muted-foreground">{value} goes here.</p>}</Panes>;
export const Columns = () => <Panes {...props} layout={paneColumns(['Notes', 'Preview'])}>{({ value }) => <p className="p-3 text-sm text-muted-foreground">{value} goes here.</p>}</Panes>;
