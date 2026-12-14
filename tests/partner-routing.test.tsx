// @vitest-environment jsdom
import React, { StrictMode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { notificationPath } from '../lib/notificationRoutes';
import { nativeAuthDestination } from '../lib/nativeAuthCallback';
import { partnerDestination } from '../lib/navigation';
import PartnerAuthCallback from '../pages/partner/PartnerAuthCallback';

const auth = vi.hoisted(() => ({
  user: {id:'a',role:'partner'}, loading:false, refreshUser:vi.fn(), signOut:vi.fn(), rpc:vi.fn()
}));
vi.mock('../contexts/AuthContext', () => ({useAuth: () => auth}));
vi.mock('../lib/supabase', () => ({supabase: {rpc: auth.rpc}}));

function openCallback() {
  render(<StrictMode><MemoryRouter initialEntries={['/partner/auth-callback']}>
    <Routes>
      <Route path="/partner/auth-callback" element={<PartnerAuthCallback/>}/>
      <Route path="/partner/dashboard" element={<p>Partner home</p>}/>
      <Route path="/dashboard" element={<p>Tracker home</p>}/>
    </Routes>
  </MemoryRouter></StrictMode>);
}
beforeEach(() => {auth.user.role='partner'; sessionStorage.clear();});
afterEach(cleanup);

it.each([
  ['/notes','/partner/notes'], ['/games/tictactoe','/partner/games/tictactoe'],
  ['/settings/profile','/partner/profile'], ['/settings/notifications','/partner/settings/notifications'],
  ['/settings/history','/partner/logs'], ['/health','/partner/health'], ['/exercise','/partner/exercise'],
  ['/log/details','/partner/logs'], ['/onboarding','/partner/dashboard'],
])('keeps %s in the partner layout', (input, target) => {
  expect(partnerDestination(input)).toBe(target);
  expect(notificationPath(input,'/dashboard','partner')).toBe(target);
});
it('preserves game parameters and safely falls back inside the partner space', () => {
  expect(notificationPath('/#/games/rps?room=1','/dashboard','partner')).toBe('/partner/games/rps?room=1');
  expect(notificationPath('https://other.invalid','/dashboard','partner')).toBe('/partner/dashboard');
});
it('returns native partner login to the verified partner dashboard',async()=>{
  sessionStorage.setItem('twilight-partner-oauth','login');
  expect(nativeAuthDestination()).toBe('#/partner/auth-callback');
  openCallback();
  expect(await screen.findByText('Partner home')).toBeTruthy();
  expect(auth.rpc).not.toHaveBeenCalled();
  expect(nativeAuthDestination()).toBe('#/');
});
it.each(['login',String(Date.now()-700000)])('does not reclassify an existing tracker on %s',async intent=>{
  auth.user.role='user';
  sessionStorage.setItem('twilight-partner-oauth',intent);
  openCallback();
  expect(await screen.findByText('Switch account')).toBeTruthy();
  expect(screen.queryByText('Tracker home')).toBeNull();
  expect(auth.rpc).not.toHaveBeenCalled();
});
it('submits explicit new-account selection only once and surfaces refusal',async()=>{
  auth.user.role='user';
  sessionStorage.setItem('twilight-partner-oauth',String(Date.now()));
  auth.rpc.mockResolvedValueOnce({error:{message:'existing account'}});
  openCallback();
  await waitFor(()=>expect(screen.getByRole('alert')).toBeTruthy());
  expect(auth.rpc).toHaveBeenCalledTimes(1);
  expect(auth.refreshUser).not.toHaveBeenCalled();
});
