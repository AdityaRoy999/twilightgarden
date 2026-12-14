import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { configurePrivateData, encryptedRecords } from '../lib/privateData';
import { installVault } from '../lib/vaultRuntime';

beforeEach(() => installVault({userId:'owner', epoch:'fixture'} as Parameters<typeof installVault>[0]));
afterEach(() => installVault(null));

function fixture(fail = false) {
  let rows = Array.from({length: 503}, (_, i) => ({id:String(i).padStart(4,'0')}));
  const pages: string[] = [];
  const from = vi.fn(() => {
    let cursor = '';
    const query = {
      select: () => query, eq: () => query, order: () => query, limit: () => query,
      gt: (key: string, value: string) => { expect(key).toBe('id'); cursor = value; return query; },
      then: (resolve: (value: unknown) => void) => {
        pages.push(cursor);
        if (cursor && fail) return resolve({error:new Error('offline')});
        const data = rows.filter(r => r.id > cursor).slice(0,500);
        // A concurrent deletion on the previous page must not skip row 500.
        rows = rows.slice(1);
        resolve({data,error:null});
      },
    };
    return query;
  });
  configurePrivateData({from} as unknown as Parameters<typeof configurePrivateData>[0]);
  return pages;
}

it('uses the last encrypted id, shares in-flight reads and caches owner data',async()=>{
  const pages=fixture();
  const [a,b]=await Promise.all([encryptedRecords('owner','daily_logs'),encryptedRecords('owner','daily_logs')]);
  expect(a).toBe(b);
  expect(a).toHaveLength(503);
  expect(a[500].id).toBe('0500');
  expect(await encryptedRecords('owner','daily_logs')).toBe(a);
  expect(pages).toEqual(['','0499']);
});
it('never caches a failed page or a shared response',async()=>{
  fixture(true);
  await expect(encryptedRecords('owner','daily_logs')).rejects.toThrow('offline');
  const pages=fixture();
  await encryptedRecords('owner','daily_logs');
  await encryptedRecords('partner','daily_logs');
  await encryptedRecords('partner','daily_logs');
  expect(pages.filter(cursor=>!cursor)).toHaveLength(3);
});
