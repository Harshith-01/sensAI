import { zodResolver } from '@hookform/resolvers/zod';
import {
  updateLearnerProfileRequestSchema,
  type LearnerProfile,
  type UpdateLearnerProfileRequest,
} from '@sensai/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { Button } from '../../components/ui/button';
import { updateLearnerProfile } from './auth-api';

export function ProfileForm({ learner }: { learner: LearnerProfile }) {
  const queryClient = useQueryClient();
  const form = useForm<UpdateLearnerProfileRequest>({
    resolver: zodResolver(updateLearnerProfileRequestSchema),
    defaultValues: {
      displayName: learner.displayName,
      targetLevel: learner.targetLevel,
      dailyGoalMinutes: learner.dailyGoalMinutes,
    },
  });
  const mutation = useMutation({
    mutationFn: updateLearnerProfile,
    onSuccess: (updatedLearner) => {
      queryClient.setQueryData(['auth', 'session'], { learner: updatedLearner });
      form.reset(updatedLearner);
    },
  });

  return (
    <section className="mx-auto max-w-xl">
      <p className="text-sm font-semibold uppercase tracking-widest text-indigo-300">Profile</p>
      <h1 className="mt-2 text-3xl font-bold">Learning preferences</h1>
      <p className="mt-3 text-slate-400">Signed in as {learner.email}</p>
      <form
        className="mt-8 space-y-5 rounded-3xl border border-slate-800 bg-slate-900/60 p-8"
        onSubmit={form.handleSubmit((input) => mutation.mutate(input))}
      >
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Display name</span>
          <input
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-indigo-400"
            {...form.register('displayName')}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Target JLPT level</span>
          <select
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-indigo-400"
            {...form.register('targetLevel')}
          >
            {['N5', 'N4', 'N3', 'N2', 'N1'].map((level) => (
              <option key={level}>{level}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Daily goal (minutes)</span>
          <input
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-indigo-400"
            type="number"
            min={5}
            max={180}
            {...form.register('dailyGoalMinutes', { valueAsNumber: true })}
          />
        </label>
        {mutation.error && <p className="text-sm text-rose-300">{mutation.error.message}</p>}
        {mutation.isSuccess && <p className="text-sm text-emerald-300">Preferences saved.</p>}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Save preferences'}
        </Button>
      </form>
    </section>
  );
}
