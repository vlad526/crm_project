import type { FC } from "react";
import Input from "../ui/input.tsx";
import type { IGroup } from "../../models/interfaces/IGroup/IGroup.ts";

type GroupFieldProps = {
  mode: "add" | "select";
  inputValue: string;
  selectedGroupId: string | number;
  groups: IGroup[];
  error?: string;
  onInputChange: (val: string) => void;
  onSelectChange: (groupId: number | null) => void;
  onAddClick: () => void;
  onSelectModeClick: () => void;
};

export const GroupField: FC<GroupFieldProps> = ({
                                                  mode,
                                                  inputValue,
                                                  selectedGroupId,
                                                  groups,
                                                  error,
                                                  onInputChange,
                                                  onSelectChange,
                                                  onAddClick,
                                                  onSelectModeClick,
                                                }) => (
  <div>
    <label htmlFor="group" className="block mb-1 text-gray-700">
      Group
    </label>

    {mode === "add" ? (
      <Input
        id="group"
        value={inputValue}
        onChange={(e) => onInputChange(e.target.value)}
        className="w-full bg-gray-100 border-transparent px-3 py-2 rounded-md focus:outline-none"
        placeholder="Group"
      />
    ) : (
      <select
        id="group"
        value={selectedGroupId}
        onChange={(e) =>
          onSelectChange(e.target.value === "" ? null : Number(e.target.value))
        }
        className="w-full bg-gray-100 border-transparent px-3 py-2 rounded-md focus:outline-none"
      >
        <option value="">No group</option>
        {groups.map((group) => (
          <option key={group.id} value={group.id}>
            {group.name}
          </option>
        ))}
      </select>
    )}

    {error && <span className="text-red-500 text-xs">{error}</span>}

    <div className="flex w-full gap-1 mt-1">
      <button
        type="button"
        onClick={onAddClick}
        className={`flex-1 py-1.5 text-xs font-semibold uppercase tracking-wide rounded-[4px] text-white transition-colors ${
          mode === "add"
            ? "bg-[#388e3c] shadow-inner"
            : "bg-[#43a047] hover:bg-[#388e3c]"
        }`}
      >
        Add
      </button>

      <button
        type="button"
        onClick={onSelectModeClick}
        className={`flex-1 py-1.5 text-xs font-semibold uppercase tracking-wide rounded-[4px] text-white transition-colors ${
          mode === "select"
            ? "bg-[#388e3c] shadow-inner"
            : "bg-[#43a047] hover:bg-[#388e3c]"
        }`}
      >
        Select
      </button>
    </div>
  </div>
);