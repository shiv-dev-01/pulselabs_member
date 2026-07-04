import { Sparkles } from "lucide-react";

interface WelcomeCardProps {
  userName: string;
}

export function WelcomeCard({ userName }: WelcomeCardProps) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <section className="px-4 pt-4 pb-2">
      <div className="gradient-bg rounded-2xl p-5 text-primary-foreground relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 opacity-80" />
            <span className="text-sm opacity-90">{greeting}</span>
          </div>
          <h1 className="text-2xl font-semibold mb-3">{userName}</h1>
          <p className="text-sm opacity-90 leading-relaxed">
            Your health, on your time. 100% online and confidential.
          </p>
        </div>
      </div>
    </section>
  );
}
