/**
 * Server-side adapter for the Zernio Unified Social Media API (https://zernio.com/api/v1).
 * Never import this file in client components.
 */

export type SocialPlatform = 'instagram' | 'youtube' | 'x' | 'facebook';

export interface ConnectedSocialAccount {
  providerAccountId: string;
  platform: SocialPlatform;
  accountName: string;
  accountHandle: string | null;
  avatarUrl: string | null;
}

export interface CreatePostInput {
  accountIds: string[]; // Zernio provider_account_id values
  content: string;
  youtubeTitle?: string | null;
  mediaUrls?: string[];
  scheduledFor?: string | null; // ISO 8601 timestamp; null = publish now
}

export interface PerAccountPostResult {
  status: 'scheduled' | 'published' | 'failed';
  provider_post_id: string | null;
  error_message: string | null;
}

export interface CreatePostResponse {
  overallStatus: 'scheduled' | 'published' | 'partial_failed' | 'failed';
  results: Record<string, PerAccountPostResult>;
}

export interface SocialWebhookEvent {
  event: 'post.published' | 'post.failed' | 'post.partial_failed';
  providerPostId: string;
  providerAccountId: string;
  status: 'published' | 'failed';
  errorMessage: string | null;
}

function getConfig() {
  const apiKey = process.env.SOCIAL_API_KEY;
  const baseUrl = (process.env.SOCIAL_API_BASE_URL || 'https://zernio.com/api/v1').replace(/\/$/, '');
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');

  if (!apiKey) {
    throw new Error('Missing SOCIAL_API_KEY environment variable');
  }

  return { apiKey, baseUrl, appUrl };
}

async function zernioFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const { apiKey, baseUrl } = getConfig();
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...(init?.headers || {}),
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Zernio API error (${res.status}): ${text || res.statusText}`);
  }

  return (await res.json()) as T;
}

/**
 * Generates a white-labeled OAuth connect URL for the given platform.
 * The caller is responsible for creating and persisting `stateToken` in `oauth_states`.
 */
export async function getConnectUrl(
  platform: SocialPlatform,
  stateToken: string
): Promise<string> {
  const { appUrl } = getConfig();
  const redirectUrl = `${appUrl}/api/social/callback?state=${encodeURIComponent(stateToken)}`;
  const zernioPlatform = platform === 'x' ? 'twitter' : platform;

  // Zernio requires a profileId on GET /connect/{platform}
  const profilesRes = await zernioFetch<{
    profiles?: Array<{ _id?: string; id?: string }>;
    data?: Array<{ _id?: string; id?: string }>;
  }>('/profiles');
  const profiles = profilesRes.profiles || profilesRes.data || [];
  const profileId = profiles[0]?._id || profiles[0]?.id;

  if (!profileId) {
    throw new Error('No Zernio profile found. Create a profile in Zernio first.');
  }

  const params = new URLSearchParams({
    profileId,
    redirect_url: redirectUrl,
  });

  const data = await zernioFetch<{ authUrl?: string; url?: string; connectUrl?: string }>(
    `/connect/${zernioPlatform}?${params.toString()}`
  );

  const url = data.authUrl || data.url || data.connectUrl;
  if (!url) {
    throw new Error('Zernio API did not return an OAuth connect URL');
  }

  return url;
}

/**
 * Exchanges the OAuth callback code/accountId with Zernio and returns normalized account details.
 */
export async function verifyAndExchangeCallback(params: {
  code?: string | null;
  accountId?: string | null;
  platform: SocialPlatform;
}): Promise<ConnectedSocialAccount> {
  const zernioPlatform = params.platform === 'x' ? 'twitter' : params.platform;

  const accountsRes = await zernioFetch<{
    accounts?: Array<{
      _id?: string;
      id?: string;
      platform?: string;
      username?: string;
      displayName?: string;
      name?: string;
      profilePicture?: string;
      avatarUrl?: string;
    }>;
    data?: Array<{
      _id?: string;
      id?: string;
      platform?: string;
      username?: string;
      displayName?: string;
      name?: string;
      profilePicture?: string;
      avatarUrl?: string;
    }>;
  }>('/accounts');

  const accounts = accountsRes.accounts || accountsRes.data || [];
  const matched =
    (params.accountId
      ? accounts.find((a) => (a._id || a.id) === params.accountId)
      : undefined) ||
    accounts.find((a) => a.platform === zernioPlatform || a.platform === params.platform);

  const providerAccountId = matched?._id || matched?.id || params.accountId;
  if (!providerAccountId) {
    throw new Error('Zernio callback did not return a connected account');
  }

  return {
    providerAccountId,
    platform: params.platform,
    accountName: matched?.displayName || matched?.name || matched?.username || 'Connected Account',
    accountHandle: matched?.username || null,
    avatarUrl: matched?.profilePicture || matched?.avatarUrl || null,
  };
}

/**
 * Creates a post (immediate or scheduled) across one or more connected Zernio accounts.
 */
export async function createPost(input: CreatePostInput): Promise<CreatePostResponse> {
  const publishNow = !input.scheduledFor;

  // Map each accountId to its Zernio platform
  const accountsRes = await zernioFetch<{
    accounts?: Array<{ _id?: string; id?: string; platform?: string }>;
    data?: Array<{ _id?: string; id?: string; platform?: string }>;
  }>('/accounts');
  const zernioAccounts = accountsRes.accounts || accountsRes.data || [];
  const platformById = new Map<string, string>();
  for (const acc of zernioAccounts) {
    const id = acc._id || acc.id;
    if (id && acc.platform) {
      platformById.set(id, acc.platform);
    }
  }

  const platforms = input.accountIds.map((accountId) => ({
    platform: platformById.get(accountId) || 'instagram',
    accountId,
  }));

  const mediaItems = input.mediaUrls?.length
    ? input.mediaUrls.map((url) => ({
        type: /\.(mp4|mov|webm|m4v)(\?|$)/i.test(url) ? 'video' : 'image',
        url,
      }))
    : undefined;

  const data = await zernioFetch<{
    results?: Record<
      string,
      {
        status?: 'scheduled' | 'published' | 'failed';
        post_id?: string;
        id?: string;
        error?: string;
      }
    >;
    post?: { _id?: string; id?: string; status?: string };
    post_id?: string;
    id?: string;
  }>('/posts', {
    method: 'POST',
    body: JSON.stringify({
      content: input.content,
      platforms,
      mediaItems,
      publishNow,
      scheduledFor: input.scheduledFor || undefined,
      title: input.youtubeTitle || undefined,
    }),
  });

  const results: Record<string, PerAccountPostResult> = {};

  if (data.results) {
    for (const [accountId, res] of Object.entries(data.results)) {
      results[accountId] = {
        status: res.status || (publishNow ? 'published' : 'scheduled'),
        provider_post_id: res.post_id || res.id || null,
        error_message: res.error || null,
      };
    }
  } else {
    const fallbackId = data.post_id || data.id || null;
    for (const accountId of input.accountIds) {
      results[accountId] = {
        status: publishNow ? 'published' : 'scheduled',
        provider_post_id: fallbackId,
        error_message: null,
      };
    }
  }

  const statuses = Object.values(results).map((r) => r.status);
  const hasFailed = statuses.includes('failed');
  const hasSuccess = statuses.includes('published') || statuses.includes('scheduled');

  let overallStatus: CreatePostResponse['overallStatus'] = publishNow ? 'published' : 'scheduled';
  if (hasFailed && hasSuccess) {
    overallStatus = 'partial_failed';
  } else if (hasFailed && !hasSuccess) {
    overallStatus = 'failed';
  }

  return { overallStatus, results };
}

/**
 * Cancels/deletes a scheduled post on Zernio.
 */
export async function deleteScheduledPost(providerPostId: string): Promise<void> {
  await zernioFetch(`/posts/${encodeURIComponent(providerPostId)}`, {
    method: 'DELETE',
  });
}

/**
 * Parses and normalizes an incoming Zernio webhook payload.
 */
export function parseWebhookPayload(payload: unknown): SocialWebhookEvent | null {
  if (!payload || typeof payload !== 'object') return null;
  const p = payload as Record<string, unknown>;

  const event = typeof p.event === 'string' ? p.event : null;
  const providerPostId = typeof p.post_id === 'string' ? p.post_id : typeof p.id === 'string' ? p.id : null;
  const providerAccountId = typeof p.account_id === 'string' ? p.account_id : null;

  if (!event || !providerPostId || !providerAccountId) {
    return null;
  }

  if (event !== 'post.published' && event !== 'post.failed' && event !== 'post.partial_failed') {
    return null;
  }

  return {
    event,
    providerPostId,
    providerAccountId,
    status: event === 'post.failed' ? 'failed' : 'published',
    errorMessage: typeof p.error === 'string' ? p.error : null,
  };
}
