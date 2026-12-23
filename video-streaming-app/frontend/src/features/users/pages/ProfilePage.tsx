import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { changeFullNameSchema, changePasswordSchema, type ChangeFullNameValues, type ChangePasswordValues } from '@/features/auth/schemas/authSchemas'
import { useChangeAvatar, useChangeCoverImage, useChangeFullName, useChangePassword, useUploadCoverImage } from '@/features/auth/hooks/useProfileMutations'
import { getApiErrorMessage } from '@/lib/axios'

export function ProfilePage() {
  const { user } = useAuth()
  const changePassword = useChangePassword()
  const changeFullName = useChangeFullName()
  const changeAvatar = useChangeAvatar()
  const uploadCover = useUploadCoverImage()
  const changeCover = useChangeCoverImage()
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [nameMsg, setNameMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [avatarMsg, setAvatarMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [coverMsg, setCoverMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const pwForm = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema), defaultValues: { oldPassword: '', newPassword: '', confirmPassword: '' } })
  const nameForm = useForm<ChangeFullNameValues>({ resolver: zodResolver(changeFullNameSchema), defaultValues: { fullName: user?.fullName ?? '' } })

  const onPassword = async (values: ChangePasswordValues) => {
    setPwMsg(null)
    try {
      await changePassword.mutateAsync(values)
      pwForm.reset()
      setPwMsg({ type: 'ok', text: 'Password updated successfully.' })
    } catch (err) {
      setPwMsg({ type: 'err', text: getApiErrorMessage(err, 'Could not update password.') })
    }
  }

  const onName = async (values: ChangeFullNameValues) => {
    setNameMsg(null)
    try {
      await changeFullName.mutateAsync(values)
      setNameMsg({ type: 'ok', text: 'Name updated successfully.' })
    } catch (err) {
      setNameMsg({ type: 'err', text: getApiErrorMessage(err, 'Could not update name.') })
    }
  }

  const onAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarMsg(null)
    try {
      await changeAvatar.mutateAsync(file)
      setAvatarMsg({ type: 'ok', text: 'Avatar updated.' })
    } catch (err) {
      setAvatarMsg({ type: 'err', text: getApiErrorMessage(err, 'Could not update avatar.') })
    } finally {
      e.target.value = ''
    }
  }

  const onCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverMsg(null)
    try {
      if (user?.coverImage?.url) {
        await changeCover.mutateAsync(file)
      } else {
        await uploadCover.mutateAsync(file)
      }
      setCoverMsg({ type: 'ok', text: 'Cover image updated.' })
    } catch (err) {
      setCoverMsg({ type: 'err', text: getApiErrorMessage(err, 'Could not update cover image.') })
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text)]">Profile</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Manage your account details and images.</p>
      </div>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar src={user?.avatar?.url} name={user?.fullName} size={72} />
            <div>
              <p className="text-lg font-semibold text-[var(--text)]">{user?.fullName}</p>
              <p className="text-sm text-[var(--text-muted)]">{user?.username}</p>
              <p className="text-sm text-[var(--text-muted)]">{user?.email}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-white px-4 h-10 text-sm font-medium hover:bg-[#fafafa]">
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onAvatar} />
              {changeAvatar.isPending ? 'Uploading...' : 'Change avatar'}
            </label>
            <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-white px-4 h-10 text-sm font-medium hover:bg-[#fafafa]">
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onCover} />
              {(uploadCover.isPending || changeCover.isPending) ? 'Uploading...' : (user?.coverImage?.url ? 'Change cover image' : 'Upload cover image')}
            </label>
          </div>
        </div>
        {avatarMsg && <p className={`mt-3 text-sm ${avatarMsg.type === 'ok' ? 'text-green-700' : 'text-[#b42318]'}`}>{avatarMsg.text}</p>}
        {coverMsg && <p className={`mt-1 text-sm ${coverMsg.type === 'ok' ? 'text-green-700' : 'text-[#b42318]'}`}>{coverMsg.text}</p>}
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-6">
        <h2 className="text-base font-semibold text-[var(--text)]">Change full name</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">You can change your name once every 3 days (backend rule).</p>
        <form onSubmit={nameForm.handleSubmit(onName)} className="mt-4 max-w-md space-y-4">
          <Input label="Full name" error={nameForm.formState.errors.fullName?.message} {...nameForm.register('fullName')} />
          {nameMsg && <p className={`text-sm ${nameMsg.type === 'ok' ? 'text-green-700' : 'text-[#b42318]'}`}>{nameMsg.text}</p>}
          <Button type="submit" loading={changeFullName.isPending}>Save name</Button>
        </form>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-6">
        <h2 className="text-base font-semibold text-[var(--text)]">Change password</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Use your current password to set a new one.</p>
        <form onSubmit={pwForm.handleSubmit(onPassword)} className="mt-4 max-w-md space-y-4">
          <Input label="Current password" type="password" error={pwForm.formState.errors.oldPassword?.message} {...pwForm.register('oldPassword')} />
          <Input label="New password" type="password" error={pwForm.formState.errors.newPassword?.message} {...pwForm.register('newPassword')} />
          <Input label="Confirm new password" type="password" error={pwForm.formState.errors.confirmPassword?.message} {...pwForm.register('confirmPassword')} />
          {pwMsg && <p className={`text-sm ${pwMsg.type === 'ok' ? 'text-green-700' : 'text-[#b42318]'}`}>{pwMsg.text}</p>}
          <Button type="submit" loading={changePassword.isPending}>Update password</Button>
        </form>
      </section>
    </div>
  )
}
