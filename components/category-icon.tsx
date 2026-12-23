import {
  Award,
  CodeXml,
  FileBadge,
  GitPullRequest,
  GraduationCap,
  Languages,
  Package,
  Trophy,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  "Open source": GitPullRequest,
  "Developer tools": Package,
  Education: GraduationCap,
  Software: CodeXml,
  Communication: Languages,
  Recognition: Trophy,
  Participation: Award,
};

export function CategoryIcon({ category }: { category: string }) {
  const Icon = icons[category] ?? FileBadge;
  return <Icon aria-hidden="true" />;
}
