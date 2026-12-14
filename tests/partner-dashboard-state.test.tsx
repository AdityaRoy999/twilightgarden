// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import PartnerDashboard from '../pages/partner/PartnerDashboard';

const state = vi.hoisted(() => ({
  couple: {status: 'active', share_enabled: true},
  partnerData: {profile: null, settings: null, logs: []},
  sharedStatus: 'loading', refreshE2EE: vi.fn()
}));
vi.mock('../contexts/AuthContext', () => ({useAuth: () => ({user:{id:'partner'}})}));
vi.mock('../contexts/CouplesContext', () => ({useCouples: () => state}));
vi.mock('../components/ConnectionScreen', () => ({ConnectionScreen: () => null}));
vi.mock('../components/wellness/DailyGuidance', () => ({DailyGuidance: () => <p>Guidance</p>}));
vi.mock('../components/NotificationBell', () => ({default: () => null}));
vi.mock('../components/LogDetailsModal', () => ({default: () => null}));
afterEach(cleanup);
it('distinguishes loading, failure and revoked sharing from a day without a log', () => {
  const view=render(<PartnerDashboard/>);
  expect(screen.getByRole('status').textContent).toContain('Loading shared');
  state.sharedStatus='error';
  view.rerender(<PartnerDashboard/>);
  fireEvent.click(screen.getByText('Retry'));
  expect(state.refreshE2EE).toHaveBeenCalledOnce();
  state.couple.share_enabled=false;
  view.rerender(<PartnerDashboard/>);
  expect(screen.getByText(/paused health sharing/)).toBeTruthy();
  expect(screen.queryByText('Guidance')).toBeNull();
  expect(screen.queryByText('No update yet today.')).toBeNull();
});
