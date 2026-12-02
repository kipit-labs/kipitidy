import { HtmlEditor } from 'kipitidy';
import { useState } from 'react';

export const Default = () => {
  const [v, setV] = useState('<!doctype html>\n<html>\n  <body style="font-family: sans-serif">\n    <h1>Back soon</h1>\n    <p>We are updating the site.</p>\n  </body>\n</html>\n');
  return <div className="w-[36rem]"><HtmlEditor label="Maintenance page" value={v} onChange={setV} /></div>;
};
