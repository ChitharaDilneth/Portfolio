"use client";

import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { AdminModal, ConfirmDialog } from "@/components/admin/AdminModal";
import {
  ADMIN_PERMISSIONS,
  ADMIN_ROLES,
  type AdminPermission,
  type AdminRole,
  type AdminUserDTO,
} from "@/types/portfolio";

interface SecurityManagerProps {
  mode?: "security" | "users";
  currentAdminId: string;
  currentRole: AdminRole;
  initialAdmins: AdminUserDTO[];
}

export function SecurityManager({
  mode = "security",
  currentAdminId,
  currentRole,
  initialAdmins,
}: SecurityManagerProps) {
  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Admin team state
  const [prevInitialAdmins, setPrevInitialAdmins] = useState<AdminUserDTO[]>(initialAdmins);
  const [admins, setAdmins] = useState<AdminUserDTO[]>(initialAdmins);
  if (prevInitialAdmins !== initialAdmins) {
    setPrevInitialAdmins(initialAdmins);
    setAdmins(initialAdmins);
  }
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newRole, setNewRole] = useState<AdminRole>("editor");
  const [newPerms, setNewPerms] = useState<AdminPermission[]>(["content", "messages"]);
  const [teamSaving, setTeamSaving] = useState(false);
  const [teamFeedback, setTeamFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserDTO | null>(null);

  const canManageTeam = currentRole === "superadmin" || currentRole === "admin";

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPwFeedback(null);
    if (newPassword !== confirmPassword) {
      setPwFeedback({ type: "error", text: "New passwords do not match." });
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setPwFeedback({
          type: "error",
          text: json.error || "Failed to update password.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwFeedback({ type: "success", text: "Password updated successfully." });
    } catch {
      setPwFeedback({ type: "error", text: "Network error while updating password." });
    } finally {
      setPwSaving(false);
    }
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    setTeamSaving(true);
    setTeamFeedback(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          password: newUserPassword,
          role: newRole,
          permissions: newPerms,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setTeamFeedback({
          type: "error",
          text: json.error || "Failed to add admin user.",
        });
        return;
      }
      setAdmins((prev) => [...prev, json.data]);
      setAddOpen(false);
      setNewName("");
      setNewEmail("");
      setNewUserPassword("");
      setTeamFeedback({ type: "success", text: "Administrator added." });
    } catch {
      setTeamFeedback({ type: "error", text: "Network error while adding admin." });
    } finally {
      setTeamSaving(false);
    }
  }

  async function handleDeleteAdmin() {
    if (!deleteTarget) return;
    setTeamSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setTeamFeedback({
          type: "error",
          text: json.error || "Failed to remove admin.",
        });
        return;
      }
      setAdmins((prev) => prev.filter((a) => a._id !== deleteTarget._id));
      setDeleteTarget(null);
      setTeamFeedback({ type: "success", text: "Admin user removed." });
    } catch {
      setTeamFeedback({
        type: "error",
        text: "Network error while removing admin.",
      });
    } finally {
      setTeamSaving(false);
    }
  }

  function togglePerm(perm: AdminPermission) {
    setNewPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-[#111111]">
          {mode === "users" ? "Admin Users & Permissions" : "Security & Password"}
        </h2>
        <p className="text-sm text-zinc-500">
          {mode === "users"
            ? "Create, inspect, and manage role-based administrator and editor accounts."
            : "Update your administrator password and review authentication protections."}
        </p>
      </div>

      {/* Change Password (Security View) */}
      {mode === "security" && (
      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6"
      >
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-600">
          <KeyRound className="h-4 w-4 text-[#8B5CF6]" />
          Change Your Password
        </h3>

        {pwFeedback && (
          <div
            className={`flex items-center gap-2 rounded-2xl border p-3.5 text-sm ${
              pwFeedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {pwFeedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{pwFeedback.text}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              New Password (8+ chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pwSaving}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white hover:bg-[#8B5CF6] disabled:opacity-60"
        >
          {pwSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Update Password
        </button>
      </form>
      )}

      {/* Role-Based Admin Management */}
      {mode === "users" && canManageTeam && (
        <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-600">
              <ShieldCheck className="h-4 w-4 text-[#8B5CF6]" />
              Role-Based Admin Accounts
            </h3>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#8B5CF6]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add Admin / Editor
            </button>
          </div>

          {teamFeedback && (
            <div
              className={`flex items-center gap-2 rounded-2xl border p-3.5 text-sm ${
                teamFeedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <span>{teamFeedback.text}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 text-xs font-bold uppercase text-zinc-500">
                <tr>
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Permissions</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {admins.map((admin) => (
                  <tr key={admin._id}>
                    <td className="py-3 pr-4 font-semibold text-[#111111]">
                      {admin.name}
                    </td>
                    <td className="py-3 pr-4 text-zinc-600">{admin.email}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-[#8B5CF6]/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#8B5CF6]">
                        {admin.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-zinc-500">
                      {admin.role === "editor"
                        ? admin.permissions.join(", ")
                        : "All permissions"}
                    </td>
                    <td className="py-3 text-right">
                      {admin._id !== currentAdminId && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(admin)}
                          className="rounded-lg border border-zinc-200 p-1.5 text-red-600 hover:bg-red-50"
                          aria-label={`Remove ${admin.email}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {mode === "users" && !canManageTeam && (
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
          Only administrators with the <strong>admin</strong> or <strong>superadmin</strong> role can manage team accounts.
        </div>
      )}

      <AdminModal
        open={addOpen}
        title="Add Admin or Editor"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleAddAdmin} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-zinc-700">
                Full Name
              </label>
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-zinc-700">
                Email
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-zinc-700">
                Password (8+ chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-zinc-700">
                Role
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as AdminRole)}
                className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 text-sm outline-none focus:border-[#8B5CF6]"
              >
                {ADMIN_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {newRole === "editor" && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase text-zinc-700">
                Editor Permissions
              </p>
              <div className="flex flex-wrap gap-2">
                {ADMIN_PERMISSIONS.filter((p) => p !== "security").map((perm) => (
                  <button
                    key={perm}
                    type="button"
                    onClick={() => togglePerm(perm)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      newPerms.includes(perm)
                        ? "bg-[#8B5CF6] text-white"
                        : "border border-zinc-300 text-zinc-600"
                    }`}
                  >
                    {perm}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="min-h-10 rounded-full border border-zinc-300 px-5 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={teamSaving}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white hover:bg-[#8B5CF6]"
            >
              {teamSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Account
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Admin Account?"
        description={`Are you sure you want to remove "${deleteTarget?.email}"?`}
        loading={teamSaving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteAdmin}
      />
    </div>
  );
}
