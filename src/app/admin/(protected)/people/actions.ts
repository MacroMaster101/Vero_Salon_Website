'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireRole } from '@/lib/supabase/auth';
import { getUser } from '@/lib/supabase/auth';
import { canAdminDelete } from '@/lib/account/guards';
import { deleteUserData } from '@/lib/account/delete';
import { canSetRole } from '@/lib/auth/role-rules';
import type { Role } from '@/lib/auth/roles';
import { syncStylistToProfiles } from '@/lib/identity/sync';
import { env } from '@/lib/env';
import { inviteDecision, shellCardFromEmail, type InviteDecision, type InviteTarget } from '@/lib/staff/invite-rules';

type Result = { ok: true } | { error: string };
/** `link`: to send to a person who was not here before */
type Invited = { ok: true; note?: string; link?: string } | { error: string };

export async function setRole(formData: FormData): Promise<Result> {
  const actor = await requireRole(['owner'], '/admin/people');
  const id = String(formData.get('id') ?? '');
  const role = String(formData.get('role') ?? 'user');
  const stylistRaw = String(formData.get('stylist_id') ?? '');
  const stylist_id = role === 'user' || stylistRaw === '' ? null : stylistRaw; // a card belongs to the team
  if (!['user', 'staff', 'receptionist', 'owner', 'webdev'].includes(role)) return { error: 'Invalid role' };
  const sb = await createClient();
  const { data: target } = await sb.from('profiles').select('role, stylist_id').eq('id', id).single();
  if (!target) return { error: 'User not found' };
  if (!canSetRole(actor.role, target.role as Role, role as Role)) {
    return { error: 'You are not allowed to make that change.' };
  }
  if (target.role === 'user' && role !== 'user') {
    const { data } = await createAdminClient().auth.admin.getUserById(id);
    if (!data?.user?.email_confirmed_at) return { error: 'They have not confirmed their email yet. Use Invite staff instead.' };
  }
  // Admin RLS allows this; the privilege trigger re-checks the same rule in the DB.
  const { data: saved, error } = await sb.from('profiles').update({ role: role as Role, stylist_id }).eq('id', id).select('role').maybeSingle();
  if (error) return { error: saveProblem(error) };
  if (saved?.role !== role) return { error: 'You are not allowed to make that change.' };
  if (target.stylist_id && target.stylist_id !== stylist_id) {
    // their own photo file stays theirs to change, so the card they leave stops using it
    await sb.from('stylists').update({ avatar_url: null }).eq('id', target.stylist_id).like('avatar_url', `%/avatars/${id}/%`);
    revalidatePath('/', 'layout');
  }
  revalidatePath('/admin/people');
  revalidatePath('/owner/team');
  revalidatePath('/owner/accounts');
  return { ok: true };
}

/** The web dev hands a customer's account to the owner, or takes it back (also the answer to a request). */
export async function setOwnerAccess(formData: FormData): Promise<Result> {
  await requireRole(['webdev'], '/admin/people');
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing user' };
  const sb = await createClient();
  const { data, error } = await sb.from('profiles').update({ owner_access: formData.get('give') ? 'given' : null }).eq('id', id).eq('role', 'user').select('id');
  if (error) return { error: saveProblem(error) };
  if (!data?.length) return { error: 'User not found' };
  revalidatePath('/admin', 'layout'); // the count in the menu too
  revalidatePath('/owner/accounts');
  return { ok: true };
}

export async function adminDeleteUser(formData: FormData): Promise<Result> {
  const actor = await requireRole(['webdev'], '/admin/people');
  const admin = await getUser();
  const id = String(formData.get('id') ?? '');
  if (!admin || !id) return { error: 'Missing user' };
  if (!canAdminDelete(admin.id, id)) return { error: "You can't delete your own account here." };

  // Capture the linked stylist card before the profile row disappears.
  const sb = await createClient();
  const { data: target } = await sb.from('profiles').select('stylist_id, role').eq('id', id).single();
  if (target?.role === 'webdev' && actor.role !== 'webdev') return { error: "Only the web developer can remove that account." };

  const res = await deleteUserData(id);
  if (!res.ok) return { error: `Delete failed (${res.step}): ${res.message}` };

  // Offboarding removes the person's card too. Stylists with booking history
  // can't be hard-deleted (bookings keep a restrictive FK) — hide those instead.
  if (target?.stylist_id) {
    const del = await sb.from('stylists').delete().eq('id', target.stylist_id);
    if (del.error) {
      await sb.from('stylists').update({ is_active: false }).eq('id', target.stylist_id);
    }
  }

  revalidatePath('/admin/people');
  revalidatePath('/admin/stylists');
  revalidatePath('/owner/team');
  revalidatePath('/owner/accounts');
  revalidatePath('/', 'layout');
  return { ok: true };
}

const OTHER_CARD = 'That person already has another card. Change it under Accounts, Edit access.';
const inviteEmail = z.string().trim().toLowerCase().email('Enter a valid email address');

/**
 * profiles.email is only a hint (it was self-editable before migration 0013),
 * so a match counts only when auth.users agrees the account owns that address.
 */
async function findInviteTarget(
  admin: ReturnType<typeof createAdminClient>,
  email: string,
): Promise<InviteTarget> {
  const { data: rows } = await admin.from('profiles')
    .select('id, role, stylist_id').eq('email', email);
  for (const row of rows ?? []) {
    const { data } = await admin.auth.admin.getUserById(row.id);
    if (data?.user?.email?.toLowerCase() === email) return row as InviteTarget;
  }
  return null;
}

const ALREADY = 'That person is already staff with a card.';

/**
 * Makes the account and invites it: Supabase sends the email, or we get a link to hand over.
 * The link opens /join, not the sign-in itself: chat apps open links for their preview, which would use it up.
 */
async function sendInvite(admin: ReturnType<typeof createAdminClient>, email: string, byLink: boolean): Promise<{ id?: string; link?: string; error?: string }> {
  const options = { redirectTo: `${env.siteUrl}/auth/callback?next=${encodeURIComponent('/reset-password')}` };
  if (!byLink) {
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, options);
    return { id: data?.user?.id, error: error?.message };
  }
  const { data, error } = await admin.auth.admin.generateLink({ type: 'invite', email, options });
  const token = data?.properties?.hashed_token;
  return error || !token ? { error: error?.message ?? 'Could not make the link.' } : { id: data.user.id, link: `${env.siteUrl}/join?token=${token}` };
}

/**
 * Anyone can sign up with someone else's address and their own password, and wait for the real
 * person to confirm it. So before an unconfirmed account joins the team, that password goes.
 * `fresh`: it was unconfirmed, and needs an invite.
 */
async function dropUnprovenPassword(admin: ReturnType<typeof createAdminClient>, id: string): Promise<{ fresh: boolean; error?: string }> {
  const { data, error } = await admin.auth.admin.getUserById(id);
  if (error || !data?.user) return { fresh: false, error: error?.message ?? 'User not found' };
  if (data.user.email_confirmed_at) return { fresh: false };
  const { error: failed } = await admin.auth.admin.updateUserById(id, { password: `${crypto.randomUUID()}Aa1!` });
  return { fresh: true, error: failed?.message };
}

/** Staff who never used their invite get a new one; null for people who already joined. */
async function inviteAgain(admin: ReturnType<typeof createAdminClient>, target: InviteTarget, email: string, byLink: boolean): Promise<Invited | null> {
  if (target?.role !== 'staff') return null;
  const { data } = await admin.auth.admin.getUserById(target.id);
  if (!data?.user || data.user.email_confirmed_at || data.user.last_sign_in_at) return null;
  const { error } = await dropUnprovenPassword(admin, target.id);
  if (error) return { error };
  const sent = await sendInvite(admin, email, byLink);
  return sent.error ? { error: sent.error } : { ok: true, note: 'Invite email sent.', link: sent.link };
}

/** What went wrong, or null. A change the database refuses gives no error and changes no row, so the row is read back. */
async function makeStaff(sb: Awaited<ReturnType<typeof createClient>>, id: string, stylist_id: string): Promise<string | null> {
  const { data, error } = await sb.from('profiles').update({ role: 'staff', stylist_id }).eq('id', id).select('role').maybeSingle();
  return error ? error.message : data?.role === 'staff' ? null : 'not allowed';
}

/**
 * Invite an email as staff: send the Supabase invite (new accounts), create a
 * hidden shell stylist card, and promote+link the profile — all as the acting
 * admin/owner session, because the profiles privilege trigger rejects every
 * other actor (including the service key) for role/stylist_id changes.
 * With `card` (the button on a stylist's card) the login gets that card, not a new one.
 */
export async function inviteStaff(formData: FormData): Promise<Invited> {
  const actor = await requireRole(['owner'], '/admin/people');
  const parsed = inviteEmail.safeParse(String(formData.get('email') ?? ''));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Enter a valid email address' };
  const email = parsed.data, byLink = formData.get('how') === 'link';
  const place = z.enum(['pasyala', 'kaleliya', 'both']).catch('pasyala').parse(formData.get('location'));
  let link: string | undefined;

  const sb = await createClient();          // acting session: profiles + stylists writes
  const admin = createAdminClient();        // service role: email lookup + invite only

  const card = String(formData.get('card') ?? '');
  if (card) {
    const [{ data: exists }, { data: taken }] = await Promise.all([
      sb.from('stylists').select('id').eq('id', card).maybeSingle(),
      admin.from('profiles').select('id').eq('stylist_id', card).neq('role', 'user').limit(1),
    ]);
    if (!exists) return { error: 'That card is no longer here. Reload the page.' };
    if (taken?.length) return { error: 'This card already has a login.' };
  }

  const target = await findInviteTarget(admin, email);
  let decision: InviteDecision = inviteDecision(actor.role, target);
  if (decision.kind === 'already_staff') return card ? { error: OTHER_CARD } : await inviteAgain(admin, target, email, byLink) ?? { ok: true, note: ALREADY };
  if (decision.kind === 'refuse') return { error: decision.reason };

  let profileId: string;
  let linkedStylistId: string | null;
  if (decision.kind === 'invite_new') {
    const sent = await sendInvite(admin, email, byLink);
    if (!sent.id) {
      // Raced: the account appeared between lookup and invite — promote it instead.
      const retry = await findInviteTarget(admin, email);
      if (!retry) return { error: sent.error ?? 'Could not send the invite.' };
      decision = inviteDecision(actor.role, retry);
      if (decision.kind === 'already_staff') return card ? { error: OTHER_CARD } : { ok: true, note: ALREADY };
      if (decision.kind !== 'promote') return { error: decision.kind === 'refuse' ? decision.reason : 'Could not send the invite.' };
      profileId = decision.profileId;
      linkedStylistId = decision.stylistId;
    } else {
      link = sent.link;
      profileId = sent.id;              // profile row created by handle_new_user trigger
      linkedStylistId = null;
      // a brand-new account is the owner's own invite, so they may set it up (migration 0031)
      await admin.from('profiles').update({ owner_access: 'given' }).eq('id', profileId);
    }
  } else {
    profileId = decision.profileId;
    linkedStylistId = decision.stylistId;
  }

  // A customer who is already here is the web dev's to hand over: the owner's invite becomes a request.
  if (actor.role === 'owner' && target?.role === 'user') {
    const { data: customer } = await admin.from('profiles').select('owner_access').eq('id', profileId).maybeSingle();
    if (customer && customer.owner_access !== 'given') {
      const { error } = await admin.from('profiles').update({ owner_access: 'asked' }).eq('id', profileId);
      if (error) return { error: saveProblem(error) };
      revalidatePath('/admin', 'layout');
      return { ok: true, note: 'That email has a customer account. The web dev was asked to hand it over. After that, invite them again.' };
    }
  }

  let fresh = decision.kind === 'invite_new';
  if (!fresh) {
    const proven = await dropUnprovenPassword(admin, profileId);
    if (proven.error) return { error: proven.error };
    fresh = proven.fresh;
  }

  if (card) {
    const linkErr = await makeStaff(sb, profileId, card);
    if (linkErr) return { error: `Staff setup failed (${linkErr}) — invite this email again.` };
    // someone who had this card and left the team no longer changes it with their name and photo
    await sb.from('profiles').update({ stylist_id: null }).eq('stylist_id', card).eq('role', 'user');
    const { data: own } = await sb.from('stylists').select('name, avatar_url').eq('id', card).single();
    if (own) await syncStylistToProfiles(card, { name: own.name, ...(own.avatar_url ? { avatarUrl: own.avatar_url } : {}) });
  } else if (linkedStylistId === null) {
    const [{ data: slugRows }, { data: sortRows }] = await Promise.all([
      sb.from('stylists').select('slug'),
      sb.from('stylists').select('sort_order').order('sort_order', { ascending: false }).limit(1),
    ]);
    const shell = shellCardFromEmail(email, (slugRows ?? []).map((r) => r.slug), sortRows?.[0]?.sort_order ?? 0, place);
    const { data: created, error: shellErr } = await sb.from('stylists').insert(shell).select('id').single();
    if (shellErr || !created) return { error: `Card setup failed (${shellErr?.message ?? 'unknown'}) — try again.` };
    linkedStylistId = created.id;

    const linkErr = await makeStaff(sb, profileId, linkedStylistId);
    if (linkErr) {
      await sb.from('stylists').delete().eq('id', linkedStylistId); // rollback shell so a retry is clean
      return { error: `Staff setup failed (${linkErr}) — invite this email again.` };
    }
    if (fresh) await syncStylistToProfiles(linkedStylistId, { name: shell.name }); // until they type their own
  } else {
    const linkErr = await makeStaff(sb, profileId, linkedStylistId);
    if (linkErr) return { error: `Staff setup failed (${linkErr}) — invite this email again.` };
  }

  revalidatePath('/admin/people');
  revalidatePath('/admin/stylists');
  revalidatePath('/owner/team');
  revalidatePath('/owner/accounts');
  if (decision.kind === 'promote') { // signed up or invited before, but never confirmed: they get a new invite
    const again = await inviteAgain(admin, { id: profileId, role: 'staff', stylist_id: null }, email, byLink);
    if (again) return again;
  }
  return { ok: true, note: decision.kind === 'invite_new' ? 'Invite email sent.' : 'Existing account is now staff.', link };
}
