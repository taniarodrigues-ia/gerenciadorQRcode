"use client";

import {
  TagMultiSelect,
  type TagOption,
} from "@/components/forms/tag-multi-select";

type LinksTagFilterProps = {
  tags: TagOption[];
  value: string[];
  onChange: (tagIds: string[]) => void;
};

export function LinksTagFilter({ tags, value, onChange }: LinksTagFilterProps) {
  return (
    <TagMultiSelect
      tags={tags}
      value={value}
      onValueChange={onChange}
      label="Filtrar por tag"
      placeholder="Todas as tags"
      showToasts={false}
      withFormFields={false}
      showSelectedChips={false}
      className="w-full"
    />
  );
}
