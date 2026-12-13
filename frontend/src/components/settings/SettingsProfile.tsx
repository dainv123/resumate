"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMemberSince } from "./settings-derive";

type SettingsProfileProps = {
  user: {
    name?: string;
    email?: string;
    avatar?: string;
    createdAt?: string;
  } | null;
  authLoading?: boolean;
  isGoogle: boolean;
  saving?: boolean;
  onSave: (data: { name: string; avatar: string }) => void;
  onChangePassword: () => void;
};

export default function SettingsProfile({
  user,
  authLoading,
  isGoogle,
  saving,
  onSave,
  onChangePassword,
}: SettingsProfileProps) {
  const { t, language } = useLanguage();
  const [name, setName] = useState(user?.name || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");

  useEffect(() => {
    setName(user?.name || "");
    setAvatar(user?.avatar || "");
  }, [user?.name, user?.avatar]);

  if (authLoading || !user) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-16 w-16 rounded-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-9 w-1/2" />
      </div>
    );
  }

  const initial = (name.trim()[0] || user.email?.[0] || "?").toUpperCase();

  return (
    <div className="space-y-6">
      <h2 className="text-h2 text-foreground">
        {t("settings.profileInformation")}
      </h2>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Avatar className="h-16 w-16">
          {avatar ? <AvatarImage src={avatar} alt="" /> : null}
          <AvatarFallback className="text-h3">{initial}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-2">
          <Input
            label={t("settings.avatar")}
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            placeholder={t("settings.avatarPlaceholder")}
            helperText={t("settings.avatarHint")}
          />
        </div>
      </div>

      <Input
        label={t("settings.name")}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("settings.namePlaceholder")}
        required
      />

      <Input
        label={t("settings.email")}
        type="email"
        value={user.email || ""}
        disabled
      />

      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">
          {t("settings.accountType")}
        </p>
        <p className="rounded-sm border border-border bg-muted/40 px-3 py-2 text-body-sm text-muted-foreground">
          {isGoogle
            ? t("settings.googleAccount")
            : t("settings.emailAccount")}
        </p>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">
          {t("settings.memberSince")}
        </p>
        <p className="rounded-sm border border-border bg-muted/40 px-3 py-2 text-body-sm text-muted-foreground">
          {formatMemberSince(user.createdAt, language)}
        </p>
      </div>

      {!isGoogle ? (
        <Button type="button" variant="outline" onClick={onChangePassword}>
          {t("settings.changePassword")}
        </Button>
      ) : null}

      <div className="flex justify-end border-t border-border pt-4">
        <Button
          type="button"
          variant="primary"
          loading={saving}
          onClick={() => onSave({ name, avatar })}
        >
          {t("settings.saveChanges")}
        </Button>
      </div>
    </div>
  );
}
