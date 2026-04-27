import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function AuthRedirectPage() {
  const { userId, orgId, orgRole } = await auth();

  if (!userId) redirect('/sign-in');
  if (!orgId) redirect('/onboarding');

  if (orgRole === 'org:admin') redirect('/dashboard/firm');
  redirect('/dashboard/user');
}
