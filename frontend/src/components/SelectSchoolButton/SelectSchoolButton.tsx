import { Check, ListPlus } from "lucide-react";
import { toast } from "sonner";
import type { School } from "@/services/api";
import {
  MAX_SELECTED_SCHOOLS,
  useSearchContext,
  type SelectionMeta,
} from "@/context/SearchContext";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * Shared "Select school" control. Selection rules (limits, ordering, C1–C4
 * quotas) are intentionally not enforced here yet — only a soft cap.
 */
export function SelectSchoolButton({
  school,
  className,
  variantWhenUnselected = "outline",
  fullWidth = false,
}: {
  school: School;
  className?: string;
  variantWhenUnselected?: "outline" | "secondary" | "default";
  fullWidth?: boolean;
}) {
  const { isSelected, selectSchool, unselectSchool, pathway, track, combination } =
    useSearchContext();
  const selected = isSelected(school.school_id);
  const name = titleCase(school.name) || "This school";

  const handleClick = () => {
    if (selected) {
      unselectSchool(school.school_id);
      toast.success("Removed from your schools", { description: name });
      return;
    }
    const meta: SelectionMeta = {
      pathway,
      track,
      combination_code: combination?.code ?? null,
      combination_name: combination?.name ?? null,
      cluster: school.cluster ?? null,
    };
    const added = selectSchool(school, meta);
    if (added) {
      toast.success("Added to your schools", { description: name });
    } else {
      toast.error("Couldn't add this school", {
        description: `You can keep up to ${MAX_SELECTED_SCHOOLS} schools. Remove one to add another.`,
      });
    }
  };

  return (
    <Button
      type="button"
      onClick={handleClick}
      aria-pressed={selected}
      variant={selected ? "secondary" : variantWhenUnselected}
      className={cn("h-11 rounded-xl", fullWidth && "w-full", className)}
    >
      {selected ? (
        <Check className="size-4" aria-hidden="true" />
      ) : (
        <ListPlus className="size-4" aria-hidden="true" />
      )}
      {selected ? "Selected" : "Select school"}
    </Button>
  );
}
