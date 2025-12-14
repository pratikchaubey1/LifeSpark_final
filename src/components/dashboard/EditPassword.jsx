import React, { useState } from "react";

const API_BASE = "http://localhost:5000";

export default function EditPassword({ onDone }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const inputBase =
    "w-full mt-1.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition";
  const labelBase = "text-xs sm:text-sm font-medium text-slate-600";

  const handleSubmit = async () => {
    setMsg("");

    const token = localStorage.getItem("token");
    if (!token) {
      setMsg("Please login again.");
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMsg("Please fill all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMsg("New password and confirm password do not match.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch(`${API_BASE}/api/profile/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMsg(data.message || "Failed to update password");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMsg(data.message || "Password updated successfully.");
      onDone?.();
    } catch {
      setMsg("Failed to update password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-100 flex items-start sm:items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-md border border-slate-100 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
              Edit Password
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-1">
              Enter your current password, then set a new one.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? "Updating..." : "Edit Password"}
          </button>
        </div>

        {msg && (
          <div className="mb-4 rounded-lg border bg-white px-3 py-2 text-sm">
            {msg}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className={labelBase}>Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputBase}
            />
          </div>

          <div>
            <label className={labelBase}>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputBase}
            />
            <div className="text-[11px] text-slate-500 mt-1">
              Minimum 6 characters.
            </div>
          </div>

          <div>
            <label className={labelBase}>Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputBase}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
