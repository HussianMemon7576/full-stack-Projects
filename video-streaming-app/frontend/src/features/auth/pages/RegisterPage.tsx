import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas/authSchemas'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { getApiErrorMessage } from '@/lib/axios'

export function RegisterPage() {
  const { register: registerUser, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '' },
  })

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true })
  }, [isAuthenticated, navigate])

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null)
    try {
      await registerUser(values)
      navigate('/', { replace: true })
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to create account.'))
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center py-8">
      <div className="w-full rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[var(--text)]">Create account</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Sign up to upload videos, create playlists, and more.</p>
        </div>

        {serverError && (
          <div className="mb-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#b42318]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full name" placeholder="Your name" error={errors.fullName?.message} {...register('fullName')} />
          <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" autoComplete="new-password" placeholder="At least 7 characters" error={errors.password?.message} {...register('password')} />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-sm text-[var(--text-muted)]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[var(--text)] underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
