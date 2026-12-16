import { Check, Circle } from "lucide-react";
import { PASSWORD_RULES, passwordStrength } from "@/lib/validation";
import { cn } from "@/lib/utils";

const BAR_COLORS = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-brand-500", "bg-brand-600"];
const TEXT_COLORS = ["text-red-600", "text-red-600", "text-amber-700", "text-brand-700", "text-brand-700"];

export function PasswordStrength({ password, id }: { password: string; id?: string }) {
  const { score, label } = passwordStrength(password);
  return (
    <div id={id} className="mt-2.5" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden>
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={cn("h-1.5 flex-1 rounded-full transition-colors", password && score >= step ? BAR_COLORS[score] : "bg-gray-200")}
            />
          ))}
        </div>
        <span className={cn("w-16 text-right text-xs font-medium", password ? TEXT_COLORS[score] : "text-muted")}>
          {password ? label : ""}
        </span>
      </div>
      <ul className="mt-2 grid gap-1 sm:grid-cols-3">
        {PASSWORD_RULES.map((rule) => {
          const met = rule.test(password);
          return (
            <li key={rule.id} className={cn("flex items-center gap-1.5 text-xs", met ? "text-brand-700" : "text-muted")}>
              {met ? <Check className="size-3.5" /> : <Circle className="size-3" />}
              <span>
                {rule.label}
                <span className="sr-only">{met ? " (met)" : " (not met)"}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
