'use client';

import { api } from '@/features/travel-planner/collaboration/infrastructure/api';
import { Join } from '@/features/travel-planner/collaboration/presentation/Join';

export default function InvitePage() {
  return <Join api={api} />;
}
