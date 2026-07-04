import { useState, useEffect } from "react";
import {
  Mail,
  Phone,
  Calendar,
  User,
  Loader,
} from "lucide-react";
import { LoadingBar } from "../../components/ui/LoadingBar";
import { useAccountDetails } from "./hooks/useAccountDetails";
import { AccountDetailsSkeleton } from "./components/AccountDetailsSkeleton";
import { Button } from "../../components/ui/Button";
import { useUser } from "../../hooks/useUser";
import { updateUserDetails } from "../../services/api/user";
import { storage } from "../../utils/storage";

const fieldWrap = "rounded-xl border bg-white px-4 py-3 min-h-[48px] w-full";
const fieldBorder = "#D8D8E3";
const labelClass = "text-sm font-medium text-gray-700 mb-1.5";
const accentBg = "#D87220";

export function AccountDetails() {
  const { accountDetails, isLoading, error, refetch } = useAccountDetails();
  const user = useUser();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    first_name: "",
    last_name: "",
    phone_number: "",
    gender: "",
    dob: "",
  });

  if (error) {
    return (
      <div className="text-center py-12 px-4">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Account Details</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  const userDetails = Array.isArray(accountDetails?.user_details)
    ? accountDetails.user_details[0]
    : accountDetails?.user_details || null;
  const initials = user.initials || "U";

  // Initialize form data when userDetails are loaded
  useEffect(() => {
    if (userDetails) {
      // Format date from API (could be YYYY-MM-DD or other format)
      let dobValue = "";
      if (userDetails.dob) {
        dobValue = userDetails.dob;
      } else if ((userDetails as any)?.date_of_birth) {
        dobValue = (userDetails as any).date_of_birth;
      }

      setFormData({
        email: userDetails.email || "",
        first_name: userDetails.first_name || "",
        last_name: userDetails.last_name || "",
        phone_number: userDetails.phone_number || "",
        gender: userDetails.gender || "",
        dob: dobValue,
      });
    }
  }, [userDetails]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear success/error messages when user starts typing
    if (saveSuccess) setSaveSuccess(false);
    if (saveError) setSaveError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const userData = storage.getUserData();
      if (!userData?.email) {
        throw new Error("User email not found");
      }

      // Format dob to YYYY-MM-DD if it exists
      const dobValue = formData.dob ? formData.dob.split('T')[0] : null;

      await updateUserDetails({
        email: userData.email, // Use email from storage, not from form
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone_number: formData.phone_number,
        gender: formData.gender || null,
        dob: dobValue,
      });

      setSaveSuccess(true);
      // Refetch account details to get updated data
      if (refetch) {
        refetch();
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error: any) {
      console.error("Failed to update account details:", error);
      setSaveError(error.message || "Failed to update account details");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <LoadingBar isLoading={isLoading} />

      <div className="min-h-full" style={{ backgroundColor: "#FAF9F7" }}>
        {/* Top: back link left, avatar right */}
        {/* <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <Link
            to="/dashboard"
            className="text-gray-700 hover:text-gray-900 transition-colors no-underline font-medium"
            aria-label="Back to Account"
          >
            &lt; Account
          </Link>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold"
            style={{ backgroundColor: accentBg }}
          >
            {initials}
          </div>
        </div> */}



        <div className="max-w-2xl mx-auto px-4 pb-8">

          <div
            className="rounded-xl p-6 flex flex-col items-center"
            style={{ backgroundColor: "#fff", border: `1px solid ${fieldBorder}` }}
          >
            <div className="relative">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-semibold"
                style={{ backgroundColor: accentBg }}
              >
                {initials}
              </div>

            </div>
            {/* <p className="text-sm text-gray-500 mt-3">Tap to change photo</p> */}
          </div>

          <div style={{ height: 20 }}>

          </div>
          <div
            className="rounded-2xl bg-white p-6 md:p-8 space-y-6 shadow-sm"
            style={{ border: `1px solid ${fieldBorder}` }}
          >
            {isLoading ? (
              <AccountDetailsSkeleton />
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Success/Error Messages */}
                {saveSuccess && (
                  <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
                    Account details updated successfully!
                  </div>
                )}
                {saveError && (
                  <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {saveError}
                  </div>
                )}

                {/* First Name | Last Name side by side */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className={labelClass}>First Name</label>
                    <input
                      type="text"
                      value={formData.first_name}
                      onChange={(e) => handleInputChange("first_name", e.target.value)}
                      className={fieldWrap}
                      style={{ borderColor: fieldBorder }}
                      placeholder="First Name"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Last Name</label>
                    <input
                      type="text"
                      value={formData.last_name}
                      onChange={(e) => handleInputChange("last_name", e.target.value)}
                      className={fieldWrap}
                      style={{ borderColor: fieldBorder }}
                      placeholder="Last Name"
                    />
                  </div>
                </div>

                {/* Email - Disabled */}
                {/* <div className="mb-3">
                  <label className={`${labelClass} flex items-center gap-2`}>
                    <Mail className="w-4 h-4 text-gray-600" strokeWidth={2} />
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className={fieldWrap}
                    style={{
                      borderColor: fieldBorder,
                      backgroundColor: "#F5F5F5",
                      cursor: "not-allowed",
                      opacity: 0.7
                    }}
                    placeholder="Email"
                  />
                </div> */}

                {/* Phone */}
                <div className="mb-3">
                  <label className={`${labelClass} flex items-center gap-2`}>
                    <Phone className="w-4 h-4 text-gray-600" strokeWidth={2} />
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone_number}
                    onChange={(e) => handleInputChange("phone_number", e.target.value)}
                    className={fieldWrap}
                    style={{ borderColor: fieldBorder }}
                    placeholder="Phone Number"
                  />
                </div>

                {/* Date of Birth */}
                {/* <div className="mb-3">
                  <label className={`${labelClass} flex items-center gap-2`}>
                    <Calendar className="w-4 h-4 text-gray-600" strokeWidth={2} />
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => handleInputChange("dob", e.target.value)}
                    className={fieldWrap}
                    style={{ borderColor: fieldBorder }}
                  />
                </div> */}

                {/* Gender */}
                {/* <div className="mb-3">
                  <label className={`${labelClass} flex items-center gap-2`}>
                    <User className="w-4 h-4 text-gray-600" strokeWidth={2} />
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleInputChange("gender", e.target.value)}
                    className={fieldWrap}
                    style={{ borderColor: fieldBorder }}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div> */}

                {/* Save Changes button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full py-3 rounded-xl text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ backgroundColor: accentBg }}
                  >
                    {isSaving ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
