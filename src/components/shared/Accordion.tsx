import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface AccordionItem {
  question: string;
  answer: string | React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  className?: string;
}

export default function Accordion({ items, className = "" }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className={`divide-y divide-gray-200 border-t border-b border-gray-200 ${className}`}>
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={index}>
            <button
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex items-center justify-between w-full py-5 px-1 text-left group"
              aria-expanded={isOpen}
            >
              <span className="text-base sm:text-lg font-semibold text-gray-900 group-hover:text-oak-blue transition-colors pr-4">
                {item.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-300 ${
                  isOpen ? "rotate-180 text-oak-blue" : ""
                }`}
              />
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ${
                isOpen ? "max-h-[2000px] opacity-100 pb-6" : "max-h-0 opacity-0"
              }`}
            >
              <div className="px-1 text-gray-600 leading-relaxed space-y-3">
                {typeof item.answer === "string" ? <p>{item.answer}</p> : item.answer}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
