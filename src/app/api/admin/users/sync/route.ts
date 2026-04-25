import { auth, createClerkClient } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin-utils';
import { db } from '@/lib/db';
import { refreshUserCredits } from '@/lib/credits/validate-credits';
import { withApiLogging } from '@/lib/logging/api';

const clerk = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY as string,
});
export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes

type ClerkUser = {
  id: string;
  emailAddresses?: Array<{ id?: string; emailAddress?: string }>;
  primaryEmailAddressId?: string | null;
  firstName?: string | null;
  lastName?: string | null;
} & Record<string, unknown>;

function toRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

async function handleAdminUsersSync(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId || !(await isAdmin(userId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch a page of users from Clerk; paginate here if needed
    const {
      pageSize: bodyPageSize,
      maxPages,
      debug: bodyDebug,
      syncUsers: bodySyncUsers,
      syncPlans: bodySyncPlans,
      setCredits: bodySetCredits,
      overrideCredits,
    } = await request.json().catch(() => ({}));
    const pageSize = Math.max(1, Math.min(200, bodyPageSize || 50)); // Reduced from 500 to 200
    const max = Math.max(1, Math.min(20, maxPages || 10)); // Reduced from 100 to 20
    const debug = Boolean(bodyDebug) || process.env.DEBUG_CLERK_SYNC === '1';
    const syncUsers =
      bodySyncUsers !== undefined ? Boolean(bodySyncUsers) : true;
    const syncPlans =
      bodySyncPlans !== undefined ? Boolean(bodySyncPlans) : true;
    const setCredits =
      bodySetCredits !== undefined ? Boolean(bodySetCredits) : true;
    const overrideAmount = Number.isFinite(Number(overrideCredits))
      ? Math.max(0, Math.floor(Number(overrideCredits)))
      : null;

    const dlog = (...args: unknown[]) => {
      if (debug) console.log('[admin/users/sync]', ...args);
    };

    let totalProcessed = 0;
    let createdUsers = 0;
    let createdBalances = 0;
    let creditsRefreshed = 0;
    let pagesProcessed = 0;

    for (let page = 0; page < max; page++) {
      const response = (await clerk.users.getUserList({
        limit: pageSize,
        offset: page * pageSize,
      })) as unknown as { data?: ClerkUser[] } | ClerkUser[];
      const users: ClerkUser[] = Array.isArray(response)
        ? response
        : (response.data ?? []);
      if (!users.length) break;
      pagesProcessed++;
      dlog(`page ${page + 1}/${max}: fetched ${users.length} users`);

      // Process users in batches to prevent database connection exhaustion
      const BATCH_SIZE = 10;
      for (let i = 0; i < users.length; i += BATCH_SIZE) {
        const batch = users.slice(i, i + BATCH_SIZE);
        const batchPromises = batch.map(async (cu) => {
          totalProcessed++;
          try {
            const clerkId = cu.id;
            dlog('processing user', { clerkId });
            const primary =
              cu.emailAddresses?.find(
                (e) => e.id === cu.primaryEmailAddressId
              ) || cu.emailAddresses?.[0];
            const email = primary?.emailAddress || null;
            const name =
              [cu.firstName, cu.lastName].filter(Boolean).join(' ') ||
              cu.firstName ||
              null;

            let dbUser = await db.user.findUnique({ where: { clerkId } });
            if (syncUsers) {
              if (!dbUser) {
                dbUser = await db.user.create({
                  data: { clerkId, email, name },
                });
                createdUsers++;
              } else {
                await db.user.update({
                  where: { id: dbUser.id },
                  data: { email, name },
                });
              }
              if (dbUser) {
                const balance = await db.creditBalance.findUnique({
                  where: { userId: dbUser.id },
                });
                if (!balance) {
                  await db.creditBalance.create({
                    data: {
                      userId: dbUser.id,
                      clerkUserId: clerkId,
                      creditsRemaining: 0,
                    },
                  });
                  createdBalances++;
                  dlog('created credit balance', {
                    clerkId,
                    userId: dbUser.id,
                  });
                }
              }
            }
          } catch (innerErr) {
            console.error('Sync user failed:', innerErr);
          }
        });

        // Wait for batch to complete before processing next batch
        await Promise.allSettled(batchPromises);
      }
    }

    const payload: Record<string, unknown> = {
      processed: totalProcessed,
      createdUsers,
      createdBalances,
      creditsRefreshed,
    };

    if (debug) {
      payload.debug = {
        pagesProcessed,
      };
    }
    return NextResponse.json(payload);
  } catch (error: unknown) {
    console.error('Sync from Clerk failed:', error);
    const err = error as {
      errors?: Array<{ message?: string }>;
      message?: string;
      status?: number;
    };
    const message =
      err?.errors?.[0]?.message || err?.message || 'Failed to sync users';
    return NextResponse.json(
      { error: message },
      { status: err?.status || 500 }
    );
  }
}

export const POST = withApiLogging(handleAdminUsersSync, {
  method: 'POST',
  route: '/api/admin/users/sync',
  feature: 'admin_users',
});
