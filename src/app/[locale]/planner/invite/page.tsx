'use client';

import { api } from '@/features/travel-planner';
import { Join } from '@/features/travel-planner/public/invitation';

export default function InvitePage() {
  return <Join api={api} />;
}
