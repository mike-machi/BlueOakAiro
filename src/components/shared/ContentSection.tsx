import type { LucideIcon } from "lucide-react";

interface ContentSectionProps {
  icon?: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  title: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export default function ContentSection({
  icon: Icon,
  iconColor = "text-oak-blue",
  iconBg = "bg-oak-blue/10",
  title,
  children,
  className = "",
  id,
}: ContentSectionProps) {
  return (
    <div className={`${className}`} id={id}>
      <div className="flex items-start gap-4 mb-4">
        {Icon && (
          <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
        )}
        <h2 className="text-xl sm:text-2xl font-heading font-bold text-gray-900">
          {title}
        </h2>
      </div>
      <div className={`text-gray-600 leading-relaxed space-y-4 ${Icon ? "ml-14" : ""}`}>
        {children}
      </div>
    </div>
  );
}
