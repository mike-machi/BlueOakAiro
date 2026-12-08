import { Phone } from "lucide-react";

export default function StaffPhoneExtension({ extension }: { extension?: string }) {
  if (!extension) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
      Phone extension {extension}
    </span>
  );
}
