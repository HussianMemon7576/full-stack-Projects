import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/authSchemas'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { getApiErrorMessage } from '@/lib/axios'

export function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState<string | null>(null)
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/'

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true })
  }, [isAuthenticated, navigate, from])

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null)
    try {
      await login(values)
      navigate(from, { replace: true })
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to sign in.'))
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center py-8">
      <div className="w-full rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[var(--text)]">Sign in</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Welcome back. Sign in to manage your videos and playlists.</p>
        </div>

        {serverError && (
          <div className="mb-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#b42318]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" autoComplete="current-password" placeholder="Your password" error={errors.password?.message} {...register('password')} />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-sm text-[var(--text-muted)]">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-[var(--text)] underline underline-offset-2">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
