import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { changePassword } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import { Alert } from "../components/ui/Alert";

export function ChangePasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshUser } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state as { from?: Location })?.from?.pathname || "/dashboard";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!currentPassword) errors.current_password = "Current password is required";
    if (!newPassword || newPassword.length < 10)
      errors.new_password = "Password must be at least 10 characters";
    if (currentPassword === newPassword)
      errors.new_password = "New password must be different from current";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setError(null);
    setIsLoading(true);

    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setSuccess(true);
      await refreshUser();
      setTimeout(() => navigate(from, { replace: true }), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password change failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 bg-white rounded-lg border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">Change Password</h1>
        <p className="text-center text-gray-500 mb-8">Update your password</p>

        {error && (
          <Alert variant="error" className="mb-4" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert variant="success" className="mb-4">
            Password changed successfully! Redirecting...
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm border-gray-300"
              placeholder="••••••••"
            />
            {fieldErrors.current_password && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.current_password}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Password (min 10 characters)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm border-gray-300"
              placeholder="••••••••••"
            />
            {fieldErrors.new_password && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.new_password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || success}
            className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? "Changing..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
