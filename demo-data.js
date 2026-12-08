export const PREFIX='ksmp-demo0202-';
export const POLL_PREFIX='d0202000-0000-4000-8000-';
export const isDemoId=id=>String(id||'').startsWith(PREFIX)||String(id||'').startsWith('poll-'+POLL_PREFIX);
export const isDemoPoll=id=>String(id||'').startsWith(POLL_PREFIX);
