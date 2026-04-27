import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const { orgId, orgRole } = await auth();
  if (!orgId || orgRole !== 'org:admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const caption = formData.get('caption') as string ?? '';

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'File too large (max 5MB)' }, { status: 400 });

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID!;
  const token = process.env.CLOUDFLARE_API_TOKEN!;
  const bucket = process.env.CLOUDFLARE_R2_BUCKET!;
  const publicUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL!;

  const filename = `offers/${orgId}/${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
  const bytes = await file.arrayBuffer();

  const r2Url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucket}/objects/${encodeURIComponent(filename)}`;

  const res = await fetch(r2Url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': file.type,
    },
    body: bytes,
  });

  if (!res.ok) {
    const txt = await res.text();
    return NextResponse.json({ error: `R2 upload failed: ${txt}` }, { status: 500 });
  }

  const url = `${publicUrl}/${filename}`;
  return NextResponse.json({ success: true, url, caption }, { status: 201 });
}
