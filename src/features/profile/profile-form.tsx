"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleAlert, ImageUp, LoaderCircle, Trash2 } from "lucide-react";
import type { UserProfile } from "@/services/auth";
import { AuthError } from "@/services/auth";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/components/ui/toast";
import { hasErrors, validateProfile, type ProfileDraft } from "@/lib/validation";
import { fileToAvatarDataUrl, ImageProcessingError } from "@/lib/image";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

const toDraft = (user: UserProfile): ProfileDraft => ({
  fullName: user.fullName,
  email: user.email,
  company: user.company,
  jobTitle: user.jobTitle,
});

type Field = keyof ProfileDraft;

export function ProfileForm({ user, focusEdit }: { user: UserProfile; focusEdit: boolean }) {
  const { updateProfile } = useAuth();
  const { toast } = useToast();
  const [draft, setDraft] = useState<ProfileDraft>(() => toDraft(user));
  const [avatar, setAvatar] = useState<string | null>(user.avatarUrl);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // "Edit profile" from the menu lands here with ?edit=1 — move focus to the form (DOM side effect).
  useEffect(() => {
    if (!focusEdit) return;
    nameRef.current?.focus();
    nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusEdit]);

  const errors = validateProfile(draft);
  const visibleError = (field: Field) => (touched[field] || submitted ? errors[field] : undefined);
  const saved = toDraft(user);
  const dirty = (Object.keys(draft) as Field[]).some((k) => draft[k].trim() !== saved[k]) || avatar !== user.avatarUrl;

  const bind = (field: Field) => ({
    value: draft[field],
    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [field]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [field]: true })),
    error: visibleError(field),
    disabled: saving,
  });

  const handleAvatarFile = async (file: File | undefined) => {
    if (!file) return;
    setProcessingImage(true);
    try {
      setAvatar(await fileToAvatarDataUrl(file));
    } catch (error) {
      toast({
        tone: "error",
        title: "Couldn’t use that image",
        description: error instanceof ImageProcessingError ? error.message : "Please try another file.",
      });
    } finally {
      setProcessingImage(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const reset = () => {
    setDraft(toDraft(user));
    setAvatar(user.avatarUrl);
    setTouched({});
    setSubmitted(false);
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setFormError(null);
    if (hasErrors(errors)) return;
    setSaving(true);
    try {
      const updated = await updateProfile({ ...draft, avatarUrl: avatar });
      setDraft(toDraft(updated));
      setAvatar(updated.avatarUrl);
      setTouched({});
      setSubmitted(false);
      toast({ tone: "success", title: "Profile updated", description: "Your changes are saved and visible across InsightForge." });
    } catch (error) {
      const message = error instanceof AuthError ? error.message : "Something went wrong while saving. Please try again.";
      setFormError(message);
      toast({ tone: "error", title: "Profile not saved", description: message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="p-5">
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-canvas/50 p-4 sm:flex-row sm:items-center">
        <Avatar name={draft.fullName || user.fullName} src={avatar} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink">Profile photo</p>
          <p className="text-xs text-muted">Optional. PNG, JPG, WebP or GIF up to 5 MB. Initials are shown when empty.</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => fileRef.current?.click()} disabled={saving || processingImage}>
            {processingImage ? <LoaderCircle className="animate-spin" /> : <ImageUp />}
            {avatar ? "Change" : "Upload"}
          </Button>
          {avatar && (
            <Button size="sm" variant="ghost" onClick={() => setAvatar(null)} disabled={saving} aria-label="Remove photo">
              <Trash2 />
              Remove
            </Button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => void handleAvatarFile(e.target.files?.[0])}
        />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <TextField ref={nameRef} label="Full name" autoComplete="name" {...bind("fullName")} />
        <TextField label="Email address" type="email" autoComplete="email" {...bind("email")} />
        <TextField label="Company" autoComplete="organization" placeholder="Optional" {...bind("company")} />
        <TextField label="Job title" autoComplete="organization-title" placeholder="Optional" {...bind("jobTitle")} />
      </div>

      <p className="mt-4 text-xs text-muted">
        Role: <span className="font-medium text-ink">{user.role}</span>. Roles are managed by workspace administrators.
      </p>

      {formError && (
        <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          {formError}
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-end">
        {dirty && !saving && <span className="text-xs text-muted sm:mr-auto">You have unsaved changes</span>}
        <Button onClick={reset} disabled={!dirty || saving}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!dirty || saving || processingImage}>
          {saving && <LoaderCircle className="animate-spin" />}
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
