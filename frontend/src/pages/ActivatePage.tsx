import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { checkActivationToken, activateAccount } from "../api/auth";
import { Alert } from "../components/ui/Alert";

export function ActivatePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [enrollmentNo, setEnrollmentNo] = useState("");
  const [dob, setDob] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const [isTokenValid, setIsTokenValid] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      if (!token) {
        setIsTokenValid(false);
        setIsChecking(false);
        return;
      }
      try {
        const resp = await checkActivationToken(token);
        setIsTokenValid(resp.valid);
      } catch {
        setIsTokenValid(false);
      } finally {
        setIsChecking(false);
      }
    };
    checkToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!enrollmentNo.trim()) errors.enrollment_no = "Enrollment number is required";
    if (!dob) errors.dob = "Date of birth is required";
    if (!newPassword || newPassword.length < 10)
      errors.new_password = "Password must be at least 10 characters";
    if (!acceptedTerms) errors.accepted_terms = "You must accept the terms";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setError(null);
    setIsSubmitting(true);

    try {
      await activateAccount({
        token,
        enrollment_no: enrollmentNo.trim(),
        dob,
        new_password: newPassword,
        accepted_terms: acceptedTerms,
      });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Activation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isChecking) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-3 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!token || isTokenValid === false) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 bg-white rounded-lg border border-gray-200 shadow-sm text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Invalid or Expired Token</h1>
          <p className="text-gray-500 mb-6">This activation link is invalid or has expired.</p>
          <a href="/login" className="text-blue-600 hover:text-blue-500 underline">
            Back to Login
          </a>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 bg-white rounded-lg border border-gray-200 shadow-sm text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Account Activated!</h1>
          <p className="text-gray-500 mb-6">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 bg-white rounded-lg border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">Activate Your Account</h1>
        <p className="text-center text-gray-500 mb-8">Complete your account setup</p>
        {error && (
          <Alert variant="error" className="mb-4" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enrollment Number
            </label>
            <input
              type="text"
              value={enrollmentNo}
              onChange={(e) => setEnrollmentNo(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm border-gray-300"
              placeholder="ENR12345"
            />
            {fieldErrors.enrollment_no && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.enrollment_no}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date of Birth (YYYY-MM-DD)
            </label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm border-gray-300"
            />
            {fieldErrors.dob && <p className="mt-1 text-sm text-red-600">{fieldErrors.dob}</p>}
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
          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="accepted_terms"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1 h-4 w-4 text-blue-600 rounded"
            />
            <label htmlFor="accepted_terms" className="text-sm text-gray-600">
              I accept the terms and conditions
            </label>
          </div>
          {fieldErrors.accepted_terms && (
            <p className="text-sm text-red-600">{fieldErrors.accepted_terms}</p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? "Activating..." : "Activate Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
