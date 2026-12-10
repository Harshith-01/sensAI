import { useQuery } from '@tanstack/react-query';

import { sessionQueryOptions } from './auth-api';
import { ProfileForm } from './profile-form';

export function ProfilePage() {
  const { data } = useQuery(sessionQueryOptions);
  if (!data) {
    return null;
  }
  return <ProfileForm learner={data.learner} />;
}
