import { useUser } from "../../hooks/useUser";
import { useUserDetails } from "../../hooks/useUserDetails";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function WelcomeHeader() {
  const user = useUser();
  const { userDetails } = useUserDetails();

  // Use API data if available, fallback to localStorage data
  const firstName = userDetails?.first_name || user.name?.split(" ")[0] || "there";

  return (
    <div className="mb-4 md:mb-6">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
        {getTimeGreeting()}, {firstName}
      </h1>
    </div>
  );
}
