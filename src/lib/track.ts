/**
 * Click-path tracking for the storefront — thin wrappers over postTracking.
 *
 * Every call is fire-and-forget and can never throw into a render path: the
 * backend records what arrives, so a dropped event is a gap in the admin's
 * export, never a user-facing failure. The session id scopes a browsing
 * visit; it lives in sessionStorage so each tab is one "session".
 */
import { postTracking } from './apiClient';

const SESSION_KEY = 'dristhi_track_session';

export type ActivityEventType =
  | 'page_view'
  | 'product_view'
  | 'add_to_cart'
  | 'search'
  | 'order_placed';

function sessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const fresh = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, fresh);
    return fresh;
  } catch {
    // Private browsing without storage — an ephemeral id still ties the
    // current page's events together.
    return `ephemeral-${Date.now()}`;
  }
}

export interface TrackOptions {
  route?: string;
  productId?: string;
  searchQuery?: string;
  metadata?: Record<string, unknown>;
}

export function trackEvent(eventType: ActivityEventType, opts: TrackOptions = {}): void {
  if (typeof window === 'undefined') return; // No tracking outside the browser.
  postTracking('/api/v1/activity/track', {
    session_id: sessionId(),
    event_type: eventType,
    route: opts.route ?? null,
    product_id: opts.productId ?? null,
    search_query: opts.searchQuery ?? null,
    metadata: opts.metadata ?? null,
  });
}
