import { zodResolver } from '@hookform/resolvers/zod';
import { loginRequestSchema, registerRequestSchema, type RegisterRequest } from '@sensai/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';

import { Button } from '../../components/ui/button';
import { loginLearner, registerLearner } from './auth-api';

interface AuthFormProps {
  mode: 'login' | 'register';
}

export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<RegisterRequest>({
    resolver: zodResolver(
      isRegister
        ? registerRequestSchema
        : loginRequestSchema.extend({ displayName: registerRequestSchema.shape.displayName }),
    ),
    defaultValues: isRegister
      ? { email: '', password: '', displayName: '' }
      : { email: '', password: '', displayName: '' },
  });
  const mutation = useMutation({
    mutationFn: (input: RegisterRequest) =>
      isRegister ? registerLearner(input) : loginLearner(input),
    onSuccess: async (session) => {
      queryClient.setQueryData(['auth', 'session'], session);
      await navigate({ to: '/profile' });
    },
  });

  const errors = form.formState.errors;
  return (
    <section className="mx-auto max-w-md rounded-3xl border border-slate-800 bg-slate-900/60 p-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-indigo-300">
        Your learning space
      </p>
      <h1 className="mt-2 text-3xl font-bold">
        {isRegister ? 'Create your learner profile' : 'Welcome back'}
      </h1>
      <p className="mt-3 text-slate-400">
        {isRegister
          ? 'Start with N5 and choose a daily goal that fits your routine.'
          : 'Sign in to continue your Japanese learning path.'}
      </p>

      <form
        className="mt-8 space-y-5"
        onSubmit={form.handleSubmit((input) => mutation.mutate(input))}
      >
        {isRegister && (
          <label className="block">
            <span className="text-sm font-medium text-slate-300">Display name</span>
            <input
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-indigo-400"
              autoComplete="name"
              {...form.register('displayName')}
            />
            {errors.displayName && (
              <span className="mt-1 block text-sm text-rose-300">{errors.displayName.message}</span>
            )}
          </label>
        )}
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Email</span>
          <input
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-indigo-400"
            type="email"
            autoComplete="email"
            {...form.register('email')}
          />
          {errors.email && (
            <span className="mt-1 block text-sm text-rose-300">{errors.email.message}</span>
          )}
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Password</span>
          <input
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none focus:border-indigo-400"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={8}
            {...form.register('password')}
          />
          {errors.password && (
            <span className="mt-1 block text-sm text-rose-300">{errors.password.message}</span>
          )}
        </label>

        {mutation.error && (
          <p className="rounded-lg border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">
            {mutation.error.message}
          </p>
        )}
        <Button className="w-full" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        {isRegister ? 'Already have an account?' : 'New to sensAI?'}{' '}
        <Link
          className="font-medium text-indigo-300 hover:text-indigo-200"
          to={isRegister ? '/login' : '/register'}
        >
          {isRegister ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </section>
  );
}
