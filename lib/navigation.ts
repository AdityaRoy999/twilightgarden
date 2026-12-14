export function navigationSelected(destination:string,pathname:string) {
 const path=pathname.replace(/\/+$/,'')||'/';
 if(destination==='/settings')return path==='/settings'||path.startsWith('/settings/')||path==='/notifications';
 if(destination==='/partner/profile')return path==='/partner/profile'||path.startsWith('/partner/profile/')||path==='/partner/notifications'||path.startsWith('/partner/settings/');
 if(destination==='/insights'&&['/breathing','/exercise'].includes(path))return true;
 if(destination==='/wellness'&&path==='/health')return true;
 if(destination==='/partner/insights'&&path==='/partner/exercise')return true;
 if(destination==='/partner/insights'&&path==='/partner/health')return true;
 return path===destination;
}

// Resolve shared links before mounting the tracker shell or starting its data reads.
export function partnerDestination(pathname: string) {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (/^\/games(?:\/|$)/.test(path)) return '/partner' + path;
  if (['/notes','/dashboard','/calendar','/insights','/health','/wellness','/exercise','/settings/theme','/settings/notifications','/notifications'].includes(path))
    return '/partner' + path;
  if (path === '/breathing') return '/partner/exercise';
  if (path === '/settings/history' || path === '/log/details') return '/partner/logs';
  if (path.startsWith('/settings/') || path === '/settings') return '/partner/profile';
  return '/partner/dashboard';
}
