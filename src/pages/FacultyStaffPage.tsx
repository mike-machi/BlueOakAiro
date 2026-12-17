import { useState, useRef, useEffect } from "react";
import {
  Mail,
  Search,
  Users,
  GraduationCap,
  Wrench,
  Heart,
  BookOpen,
  Shield,
  ChevronDown,
  Award,
  Calendar,
  ExternalLink,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import StaffPhoneExtension from "../components/shared/StaffPhoneExtension";
import { type StaffMember } from "../data/staff";
import { PublicContentNotice } from "../lib/PublicContentProvider";
import { useSectionPublicContent } from "../lib/use-section-public-content";

const categoryIcons: Record<string, React.ReactNode> = {
  administration: <Shield className="w-4 h-4" />,
  "classroom-teachers": <GraduationCap className="w-4 h-4" />,
  "specialty-teachers": <BookOpen className="w-4 h-4" />,
  "special-education": <Shield className="w-4 h-4" />,
  "student-support": <Heart className="w-4 h-4" />,
  "instructional-aides": <Users className="w-4 h-4" />,
  facilities: <Wrench className="w-4 h-4" />,
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

const avatarColors = [
  "bg-oak-blue text-white",
  "bg-oak-teal text-white",
  "bg-oak-green text-white",
  "bg-oak-gold text-white",
  "bg-oak-blue-light text-white",
  "bg-oak-teal-dark text-white",
  "bg-emerald-600 text-white",
  "bg-indigo-600 text-white",
  "bg-rose-600 text-white",
  "bg-amber-600 text-white",
];

function getColorForName(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

function highlightMatch(text: string, query: string) {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-oak-gold/30 text-inherit rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

/* ── Thumbnail (40px circle) ────────────────────────── */
function StaffThumb({ member, size = 40 }: { member: StaffMember; size?: number }) {
  const [imgError, setImgError] = useState(false);

  if (member.image && !imgError) {
    return (
      <img
        src={member.image}
        alt={member.name}
        onError={() => setImgError(true)}
        className="rounded-full object-cover flex-shrink-0"
        style={{ width: size, height: size }}
        loading="lazy"
      />
    );
  }
  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold flex-shrink-0 ${getColorForName(member.name)}`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {getInitials(member.name)}
    </div>
  );
}

/* ── Expanded portrait (larger) ─────────────────────── */
function StaffPortrait({ member }: { member: StaffMember }) {
  const [imgError, setImgError] = useState(false);

  if (member.image && !imgError) {
    return (
      <img
        src={member.image}
        alt={member.name}
        onError={() => setImgError(true)}
        className="w-28 h-36 rounded-xl object-cover flex-shrink-0 shadow-md"
        loading="lazy"
      />
    );
  }
  return (
    <div
      className={`w-28 h-36 rounded-xl flex items-center justify-center text-3xl font-bold flex-shrink-0 shadow-md ${getColorForName(member.name)}`}
    >
      {getInitials(member.name)}
    </div>
  );
}

/* ── Compact card (for 2-col grid) ───────────────────── */
function StaffCard({
  member,
  isExpanded,
  onToggle,
  searchQuery,
}: {
  member: StaffMember;
  isExpanded: boolean;
  onToggle: () => void;
  searchQuery: string;
}) {
  return (
    <button
      onClick={onToggle}
      className={`w-full flex items-center gap-3 px-4 py-4 text-left group rounded-xl border transition-all duration-200 ${
        isExpanded
          ? "border-oak-blue/40 bg-oak-blue/5 shadow-sm ring-1 ring-oak-blue/10"
          : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm"
      }`}
    >
      <StaffThumb member={member} size={52} />

      <div className="flex-1 min-w-0">
        <div className="font-semibold text-gray-900 text-sm leading-snug">
          {highlightMatch(member.name, searchQuery)}
        </div>
        <div className="text-[13px] text-gray-500 truncate mt-0.5">
          {highlightMatch(member.title, searchQuery)}
        </div>
      </div>

      {member.joinedYear && (
        <span className="hidden sm:flex items-center gap-1 text-[11px] text-gray-400 flex-shrink-0">
          <Calendar className="w-3 h-3" />
          {member.joinedYear}
        </span>
      )}

      {member.email && (
        <a
          href={`mailto:${member.email}`}
          onClick={(e) => e.stopPropagation()}
          className="flex-shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-oak-blue hover:bg-oak-blue/5 transition-colors"
          title={`Email ${member.name}`}
        >
          <Mail className="w-4 h-4" />
        </a>
      )}

      <ChevronDown
        className={`w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-transform duration-200 flex-shrink-0 ${
          isExpanded ? "rotate-180 text-oak-blue" : ""
        }`}
      />
    </button>
  );
}

/* ── Expanded detail panel (full-width, below the row) ── */
function StaffDetail({ member }: { member: StaffMember }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    }
  }, [member]);

  return (
    <div
      className="overflow-hidden transition-all duration-300 ease-in-out col-span-1 md:col-span-3"
      style={{ maxHeight: height || "auto" }}
    >
      <div ref={contentRef} className="pb-2">
        <div className="bg-white border border-oak-blue/20 rounded-xl shadow-md ring-1 ring-oak-blue/5 p-5">
          <div className="flex flex-col sm:flex-row gap-5">
            <StaffPortrait member={member} />

            <div className="flex-1 min-w-0 space-y-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{member.name}</h3>
                <p className="text-sm text-oak-blue font-medium">{member.title}</p>
              </div>

              {member.credentials && (
                <div className="flex items-start gap-2 bg-oak-gold/5 border border-oak-gold/15 rounded-lg px-3 py-2">
                  <Award className="w-4 h-4 text-oak-gold mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-gray-700 leading-relaxed">
                    {member.credentials}
                  </p>
                </div>
              )}

              {member.bio && (
                <p className="text-sm text-gray-700 leading-relaxed">{member.bio}</p>
              )}

              {!member.bio && !member.credentials && (
                <p className="text-sm text-gray-400 italic">Bio coming soon.</p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-oak-blue hover:text-oak-blue-dark transition-colors bg-oak-blue/5 px-3 py-1.5 rounded-lg"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    {member.email}
                  </a>
                )}
                <StaffPhoneExtension extension={member.phoneExt} />
                {member.joinedYear && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                    <Calendar className="w-3.5 h-3.5" />
                    Joined {member.joinedYear}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 2-column grid with inline expansion ────────────── */
function StaffGrid({
  members,
  categoryId,
  expandedKey,
  setExpandedKey,
  searchQuery,
}: {
  members: StaffMember[];
  categoryId: string;
  expandedKey: string | null;
  setExpandedKey: (key: string | null) => void;
  searchQuery: string;
}) {
  // Build grid items: cards in 3 columns, detail panel injected full-width after the row containing the expanded card
  const expandedIndex = members.findIndex(
    (m) => `${categoryId}-${m.name}` === expandedKey
  );

  // Figure out which row the expanded card is in (0-indexed, 3 per row)
  // Insert the detail panel after the last card in that row
  const cols = 3;
  const insertAfterIndex = expandedIndex >= 0
    ? Math.min(Math.floor(expandedIndex / cols) * cols + (cols - 1), members.length - 1)
    : -1;

  const items: React.ReactNode[] = [];
  for (let i = 0; i < members.length; i++) {
    const member = members[i];
    const key = `${categoryId}-${member.name}`;
    items.push(
      <StaffCard
        key={key}
        member={member}
        isExpanded={expandedKey === key}
        onToggle={() => setExpandedKey(expandedKey === key ? null : key)}
        searchQuery={searchQuery}
      />
    );

    // Insert detail panel after the last card in the expanded row
    if (i === insertAfterIndex && expandedIndex >= 0) {
      items.push(
        <StaffDetail key={`detail-${expandedKey}`} member={members[expandedIndex]} />
      );
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
      {items}
    </div>
  );
}

/* ── Main page ──────────────────────────────────────── */
export default function FacultyStaffPage() {
  const content = useSectionPublicContent('staff');
  const { staffData } = content;
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  if (content.state !== "ready") return <PublicContentNotice label="Faculty & Staff" content={content} />;
  const filteredData = staffData
    .map((category) => ({
      ...category,
      members: category.members.filter(
        (m) =>
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.title.toLowerCase().includes(search.toLowerCase()) ||
          (m.bio && m.bio.toLowerCase().includes(search.toLowerCase()))
      ),
    }))
    .filter((c) => c.members.length > 0)
    .filter((c) => !activeCategory || c.id === activeCategory);

  const totalMembers = staffData.reduce((sum, c) => sum + c.members.length, 0);
  const filteredCount = filteredData.reduce((sum, c) => sum + c.members.length, 0);

  return (
    <div>
      <PageHeader
        title="Faculty & Staff"
        subtitle="Meet our dedicated team of educators and staff members"
        breadcrumbs={[
          { label: "About", href: "/about/our-school" },
          { label: "Faculty & Staff" },
        ]}
      />

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-6">
          {/* Search & filters */}
          <div className="mb-8 space-y-4">
            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, title, or bio..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-oak-blue/20 focus:border-oak-blue/30 transition-all"
              />
              {search && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-gray-400">
                  {filteredCount} of {totalMembers}
                </span>
              )}
            </div>

            {/* Category pills */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCategory(null)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  !activeCategory
                    ? "bg-oak-blue text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All Staff
                <span className="opacity-70">({totalMembers})</span>
              </button>
              {staffData.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    activeCategory === cat.id
                      ? "bg-oak-blue text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {categoryIcons[cat.id]}
                  {cat.name}
                  <span className="opacity-70">({cat.members.length})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Staff directory */}
          {filteredData.length === 0 ? (
            <div className="text-center py-16">
              <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No staff members match your search.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory(null);
                }}
                className="text-oak-blue text-sm mt-2 hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredData.map((category) => (
                <div key={category.id}>
                  {/* Category heading */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-oak-blue/10 text-oak-blue">
                      {categoryIcons[category.id]}
                    </span>
                    <h2 className="text-lg font-bold text-gray-900">{category.name}</h2>
                    <span className="text-xs text-gray-400 ml-1">
                      ({category.members.length})
                    </span>
                  </div>
                  {category.description && (
                    <p className="text-sm text-gray-500 mb-3 ml-9">{category.description}</p>
                  )}

                  {/* 2-column staff grid */}
                  <div className="ml-0 sm:ml-9">
                    <StaffGrid
                      members={category.members}
                      categoryId={category.id}
                      expandedKey={expandedKey}
                      setExpandedKey={setExpandedKey}
                      searchQuery={search}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Join our team CTA */}
      <section className="py-10 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Want to Join Our Team?</h2>
          <p className="text-gray-600 mb-5 max-w-xl mx-auto text-sm">
            Blue Oak Charter School is always looking for passionate educators who share our
            commitment to Waldorf-inspired education.
          </p>
          <a
            href="https://www.edjoin.org/Home/Jobs?keywords=Blue%20Oak%20Charter%20School"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-oak-blue hover:bg-oak-blue-dark text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-md hover:shadow-lg text-sm"
          >
            View Open Positions
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
