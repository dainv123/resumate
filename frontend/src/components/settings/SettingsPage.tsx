"use client";

import { useCallback, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { usersApi } from "@/lib/users";
import ChangePasswordDialog from "./ChangePasswordDialog";
import DeleteAccountDialog from "./DeleteAccountDialog";
import SettingsNav from "./SettingsNav";
import SettingsPlan from "./SettingsPlan";
import SettingsPreferences from "./SettingsPreferences";
import SettingsPrivacy from "./SettingsPrivacy";
import SettingsProfile from "./SettingsProfile";
import {
  isGoogleAccount,
  parseSettingsSection,
  type SettingsSection,
} from "./settings-derive";

export default function SettingsPage() {
  const { t } = useLanguage();
  const { user, loading: authLoading, updateUser, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const section = parseSettingsSection(searchParams.get("section"));
  const setSection = useCallback(
    (next: SettingsSection) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next === "profile") params.delete("section");
      else params.set("section", next);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ["user-stats"],
    queryFn: usersApi.getStats,
  });

  const profileMutation = useMutation({
    mutationFn: (data: { name: string; avatar: string }) =>
      usersApi.updateProfile(data),
    onSuccess: (updated) => {
      updateUser(updated);
      toast(t("settings.profileUpdated"));
    },
    onError: (error: { response?: { data?: { message?: string } } }) => {
      toast(error.response?.data?.message || t("settings.nameRequired"));
    },
  });

  const passwordMutation = useMutation({
    mutationFn: usersApi.changePassword,
    onSuccess: () => {
      toast(t("settings.passwordChanged"));
      setPasswordOpen(false);
    },
    onError: (error: {
      response?: { status?: number; data?: { message?: string } };
    }) => {
      if (error.response?.status === 401) {
        toast(
          error.response?.data?.message || t("settings.incorrectOldPassword")
        );
        return;
      }
      if (error.response?.status === 400) {
        toast(
          error.response?.data?.message || t("settings.invalidPasswordFormat")
        );
        return;
      }
      toast(
        error.response?.data?.message || t("settings.passwordChangeFailed")
      );
    },
  });

  const exportMutation = useMutation({
    mutationFn: usersApi.exportData,
    onSuccess: (data) => {
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `resumate-data-${new Date().toISOString()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast(t("settings.dataExported"));
    },
    onError: () => toast(t("settings.dataExported")),
  });

  const deleteMutation = useMutation({
    mutationFn: usersApi.deleteAccount,
    onSuccess: () => {
      toast(t("settings.accountDeleted"));
      setDeleteOpen(false);
      logout();
      router.push("/");
      void queryClient.clear();
    },
    onError: (error: { response?: { data?: { message?: string } } }) => {
      toast(error.response?.data?.message || t("settings.accountDeleted"));
    },
  });

  const handleSaveProfile = (data: { name: string; avatar: string }) => {
    if (!data.name.trim()) {
      toast(t("settings.nameRequired"));
      return;
    }
    profileMutation.mutate({
      name: data.name.trim(),
      avatar: data.avatar.trim(),
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        {t("settings.title")}
      </h1>

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
        <SettingsNav section={section} onSectionChange={setSection} />

        <div className="min-w-0 flex-1">
          {section === "profile" ? (
            <SettingsProfile
              user={user}
              authLoading={authLoading}
              isGoogle={isGoogleAccount(
                user as { googleId?: string; password?: string } | null
              )}
              saving={profileMutation.isPending}
              onSave={handleSaveProfile}
              onChangePassword={() => setPasswordOpen(true)}
            />
          ) : null}

          {section === "preferences" ? (
            <SettingsPreferences
              onLanguageToast={() => toast(t("settings.languageChanged"))}
            />
          ) : null}

          {section === "plan" ? (
            <SettingsPlan
              stats={stats}
              loading={statsLoading}
              isError={statsError}
              onRetry={() => void refetchStats()}
            />
          ) : null}

          {section === "privacy" ? (
            <SettingsPrivacy
              exporting={exportMutation.isPending}
              onExport={() => exportMutation.mutate()}
              onDelete={() => setDeleteOpen(true)}
            />
          ) : null}
        </div>
      </div>

      <ChangePasswordDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        loading={passwordMutation.isPending}
        onSubmit={(data) => passwordMutation.mutate(data)}
      />

      <DeleteAccountDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
