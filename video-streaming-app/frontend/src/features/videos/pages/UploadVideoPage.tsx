import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { uploadVideoSchema, type UploadVideoFormValues } from "@/features/videos/schemas/videoSchemas"
import { useUploadVideo } from "@/features/videos/hooks/useVideos"
import { Input } from "@/components/ui/Input"
import { Textarea } from "@/components/ui/Textarea"
import { Button } from "@/components/ui/Button"
import { getApiErrorMessage } from "@/lib/axios"
import { UploadCloud, Image as ImageIcon, Film } from "lucide-react"

export function UploadVideoPage() {
  const upload = useUploadVideo()
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [thumbPreview, setThumbPreview] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<UploadVideoFormValues>({
    resolver: zodResolver(uploadVideoSchema),
    defaultValues: { title: "", description: "" },
  })

  useEffect(() => {
    return () => {
      if (thumbPreview) URL.revokeObjectURL(thumbPreview)
    }
  }, [thumbPreview])

  const handleThumbnailChange = (file: File | null) => {
    setThumbnail(file)
    setThumbPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return file ? URL.createObjectURL(file) : null
    })
  }

  const onSubmit = async (values: UploadVideoFormValues) => {
    setLocalError(null)
    setSuccess(null)
    setProgress(0)
    if (!thumbnail) { setLocalError("Please select a thumbnail image."); return }
    if (!videoFile) { setLocalError("Please select a video file."); return }
    try {
      await upload.mutateAsync({ title: values.title, description: values.description, thumbnail, video: videoFile, onProgress: setProgress })
      reset()
      handleThumbnailChange(null)
      setVideoFile(null)
      setProgress(100)
      setSuccess("Video uploaded successfully.")
    } catch (err) {
      setLocalError(getApiErrorMessage(err, "Upload failed."))
    }
  }

  const busy = isSubmitting || upload.isPending

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[var(--text)]">Upload video</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Add a title, description, thumbnail, and video file. Your video will be uploaded through the backend.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-white p-6">
          {localError && <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#b42318]">{localError}</div>}
          {success && <div className="rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2 text-sm text-[#166534]">{success}</div>}

          <Input label="Title" placeholder="Give your video a clear title" error={errors.title?.message} {...register("title")} />
          <Textarea label="Description" placeholder="Tell viewers what your video is about" rows={6} error={errors.description?.message} {...register("description")} />

          <div>
            <span className="mb-2 block text-sm font-medium text-[var(--text)]">Thumbnail</span>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#cfcfcf] bg-[#fafafa] px-4 py-6 text-center hover:bg-[#f5f5f5]">
              <ImageIcon size={22} className="text-[var(--text-muted)]" />
              <span className="mt-2 text-sm font-medium text-[var(--text)]">Choose a thumbnail</span>
              <span className="mt-1 text-xs text-[var(--text-muted)]">JPEG, PNG, or WebP</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleThumbnailChange(e.target.files?.[0] ?? null)} />
            </label>
            {thumbPreview && <img src={thumbPreview} alt="Thumbnail preview" className="mt-3 aspect-video w-full rounded-lg border border-[var(--border)] object-cover" />}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-5">
            <span className="mb-2 block text-sm font-medium text-[var(--text)]">Video file</span>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#cfcfcf] bg-[#fafafa] px-4 py-8 text-center hover:bg-[#f5f5f5]">
              <UploadCloud size={24} className="text-[var(--text-muted)]" />
              <span className="mt-2 text-sm font-medium text-[var(--text)]">Select a video</span>
              <span className="mt-1 text-xs text-[var(--text-muted)]">MP4, WebM, or MOV</span>
              <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)} />
            </label>
            {videoFile && (
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-[var(--surface-muted)] px-3 py-2">
                <Film size={16} className="mt-0.5 text-[var(--text-muted)]" />
                <p className="text-sm text-[var(--text)] break-all">{videoFile.name}</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-white p-5">
            {busy && (
              <div className="mb-4">
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-[var(--text-muted)]">Uploading...</span>
                  <span className="font-medium text-[var(--text)]">{progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#ececec]">
                  <div className="h-full rounded-full bg-[var(--primary)] transition-all duration-200" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
            <Button type="submit" className="w-full" loading={busy} disabled={busy}>
              {busy ? `Uploading... ${progress}%` : "Upload video"}
            </Button>
            <p className="mt-3 text-xs text-[var(--text-muted)]">Make sure the title, description, thumbnail, and video file are ready before uploading.</p>
          </div>
        </div>
      </form>
    </div>
  )
}
