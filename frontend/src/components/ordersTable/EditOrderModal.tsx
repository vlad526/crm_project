import { type FC, useState } from "react";
import type { IOrder } from "../../models/interfaces/IOrders/IOrder.ts";
import { EnumSelect } from "../EnumSelect.tsx";
import { CoursesEnum } from "../../enums/courses.enum.ts";
import { FormatsEnum } from "../../enums/formats.enum.ts";
import { TypesEnum } from "../../enums/types.enum.ts";
import { StatusesEnum } from "../../enums/statuses.enum.ts";
import Input from "../ui/input.tsx";
import Button from "../ui/button.tsx";
import { FormField } from "../ui/FormField.tsx";
import { GroupField } from "./GroupField.tsx";
import { useAppDispatch, useAppSelector } from "../store/store.ts";
import { groupActions } from "../../slices/groupSlice.ts";
import type { IUpdateOrder } from "../../models/interfaces/IOrders/IUpdateOrder.ts";
import { mapOrderToUpdate } from "../../utils/orderUtils.ts";
import type { IGroup } from "../../models/interfaces/IGroup/IGroup.ts";
import { editOrderSchema } from "../../common/order.validator.ts";
import { getErrorMessage } from "../../utils/mapError.ts";

type EditOrderModalProps = {
    order: IOrder;
    onClose: () => void;
    onSubmit: (order: IUpdateOrder) => Promise<void> | void;
};

const toNumberOrNull = (val: string): number | null =>
  val === "" ? null : Number(val);

const getGroupId = (group: number | IGroup | null | undefined): string | number => {
    if (!group) return "";
    return typeof group === "object" ? group.id : group;
};

export const EditOrderModal: FC<EditOrderModalProps> = ({
                                                            order,
                                                            onClose,
                                                            onSubmit,
                                                        }) => {
    const dispatch = useAppDispatch();
    const { groups } = useAppSelector((state) => state.groupStoreSlice);

    const [editedOrder, setEditedOrder] = useState<IUpdateOrder>(() =>
      mapOrderToUpdate(order)
    );
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [groupMode, setGroupMode] = useState<"add" | "select">(
      order.group ? "select" : "add"
    );
    const [groupInput, setGroupInput] = useState("");

    const updateField = <K extends keyof IUpdateOrder>(
      field: K,
      val: IUpdateOrder[K]
    ) => {
        setEditedOrder((prev) => ({ ...prev, [field]: val }));
    };

    const handleClose = () => {
        const initialOrder = mapOrderToUpdate(order);
        const hasOrderChanges =
          JSON.stringify(editedOrder) !== JSON.stringify(initialOrder);
        const hasUnsavedGroup = groupMode === "add" && groupInput.trim() !== "";

        if (hasOrderChanges || hasUnsavedGroup) {
            const isConfirmed = window.confirm(
              "У вас є незбережені зміни. Ви впевнені, що хочете вийти без збереження?"
            );
            if (!isConfirmed) return;
        }
        onClose();
    };

    const handleAddGroup = async () => {
        if (groupMode === "select") {
            setGroupMode("add");
            return;
        }
        if (!groupInput.trim()) return;

        try {
            setErrors((prev) => ({ ...prev, group: "" }));
            const newGroup = await dispatch(
              groupActions.AddCreateGroup(groupInput.trim())
            ).unwrap();

            await dispatch(groupActions.fetchGroups());
            updateField("group", newGroup.id);
            setGroupMode("select");
            setGroupInput("");
        } catch (err: unknown) {
            setErrors((prev) => ({
                ...prev,
                group: getErrorMessage(err, "Failed to create group"),
            }));
        }
    };

    const validateOrder = (): boolean => {
        const { error } = editOrderSchema.validate(editedOrder, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            const newErrors: Record<string, string> = {};
            for (const detail of error.details) {
                const fieldName = detail.path[0] as string;
                if (fieldName) newErrors[fieldName] = detail.message;
            }
            setErrors(newErrors);
            return false;
        }

        setErrors({});
        return true;
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setGeneralError(null);

        if (groupMode === "add" && groupInput.trim() !== "") {
            setErrors((prev) => ({
                ...prev,
                group: "Спочатку натисніть кнопку 'Add', щоб додати цю групу",
            }));
            return;
        }

        if (!validateOrder()) return;

        setIsSubmitting(true);
        try {
            const payload: IUpdateOrder = {
                ...editedOrder,
                group:
                  editedOrder.group && typeof editedOrder.group === "object"
                    ? (editedOrder.group as IGroup).id
                    : (editedOrder.group ?? null),
            };
            await onSubmit(payload);
        } catch (err: unknown) {
            setGeneralError(getErrorMessage(err, "Failed to update order"));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
      <div
        className="fixed inset-0 flex items-center justify-center z-50"
        onMouseDown={handleClose}
      >
          <div className="absolute inset-0 bg-black/5 backdrop-opacity-50 pointer-events-none" />

          <div
            className="relative bg-white rounded-lg p-6 w-full max-w-4xl z-10 shadow-lg"
            onMouseDown={(e) => e.stopPropagation()}
          >
              {generalError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm font-medium">
                    {generalError}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="grid grid-cols-2 gap-4">
                  <GroupField
                    mode={groupMode}
                    inputValue={groupInput}
                    selectedGroupId={getGroupId(editedOrder.group)}
                    groups={groups}
                    error={errors.group}
                    onInputChange={(val) => {
                        setGroupInput(val);
                        if (errors.group) setErrors((prev) => ({ ...prev, group: "" }));
                    }}
                    onSelectChange={(id) => updateField("group", id)}
                    onAddClick={handleAddGroup}
                    onSelectModeClick={() => setGroupMode("select")}
                  />

                  <FormField htmlFor="status" label="Status" error={errors.status}>
                      <EnumSelect
                        id="status"
                        value={editedOrder.status}
                        options={Object.values(StatusesEnum)}
                        placeholder="All statuses"
                        onChange={(status) => updateField("status", status ?? null)}
                      />
                  </FormField>

                  <FormField htmlFor="name" label="Name" error={errors.name}>
                      <Input
                        id="name"
                        value={editedOrder.name ?? ""}
                        onChange={(e) => updateField("name", e.target.value)}
                        className="w-full border px-3 py-2"
                        placeholder="Name"
                      />
                  </FormField>

                  <FormField htmlFor="sum" label="Sum" error={errors.sum}>
                      <Input
                        id="sum"
                        type="number"
                        min="0"
                        value={editedOrder.sum ?? ""}
                        onChange={(e) => updateField("sum", toNumberOrNull(e.target.value))}
                        className="w-full border px-3 py-2"
                        placeholder="Sum"
                      />
                  </FormField>

                  <FormField htmlFor="surname" label="Surname" error={errors.surname}>
                      <Input
                        id="surname"
                        value={editedOrder.surname ?? ""}
                        onChange={(e) => updateField("surname", e.target.value)}
                        className="w-full border px-3 py-2"
                        placeholder="Surname"
                      />
                  </FormField>

                  <FormField
                    htmlFor="alreadyPaid"
                    label="Already paid"
                    error={errors.alreadyPaid}
                  >
                      <Input
                        id="alreadyPaid"
                        type="number"
                        min="0"
                        value={editedOrder.alreadyPaid ?? ""}
                        onChange={(e) =>
                          updateField("alreadyPaid", toNumberOrNull(e.target.value))
                        }
                        className="w-full border px-3 py-2"
                        placeholder="Already Paid"
                      />
                  </FormField>

                  <FormField htmlFor="email" label="Email" error={errors.email}>
                      <Input
                        id="email"
                        value={editedOrder.email ?? ""}
                        onChange={(e) => updateField("email", e.target.value)}
                        className="w-full border px-3 py-2"
                        placeholder="Email"
                      />
                  </FormField>

                  <FormField htmlFor="course" label="Course" error={errors.course}>
                      <EnumSelect
                        id="course"
                        value={editedOrder.course}
                        options={Object.values(CoursesEnum)}
                        placeholder="All course"
                        onChange={(course) => updateField("course", course ?? null)}
                      />
                  </FormField>

                  <FormField htmlFor="phone" label="Phone" error={errors.phone}>
                      <Input
                        id="phone"
                        maxLength={12}
                        value={editedOrder.phone ?? ""}
                        onChange={(e) => updateField("phone", e.target.value)}
                        className="w-full border px-3 py-2"
                        placeholder="Phone"
                      />
                  </FormField>

                  <FormField
                    htmlFor="course_format"
                    label="Course format"
                    error={errors.course_format}
                  >
                      <EnumSelect
                        id="course_format"
                        value={editedOrder.course_format}
                        options={Object.values(FormatsEnum)}
                        placeholder="All format"
                        onChange={(course_format) =>
                          updateField("course_format", course_format ?? null)
                        }
                      />
                  </FormField>

                  <FormField htmlFor="age" label="Age" error={errors.age}>
                      <Input
                        id="age"
                        type="number"
                        min="1"
                        value={editedOrder.age ?? ""}
                        onChange={(e) => updateField("age", toNumberOrNull(e.target.value))}
                        className="w-full border px-3 py-2"
                        placeholder="Age"
                      />
                  </FormField>

                  <FormField
                    htmlFor="course_type"
                    label="Course type"
                    error={errors.course_type}
                  >
                      <EnumSelect
                        id="course_type"
                        value={editedOrder.course_type}
                        options={Object.values(TypesEnum)}
                        placeholder="All type"
                        onChange={(course_type) =>
                          updateField("course_type", course_type ?? null)
                        }
                      />
                  </FormField>

                  <div />

                  <div className="flex justify-end gap-2 pt-4">
                      <Button
                        type="button"
                        onClick={handleClose}
                        className="px-4 py-2 border bg-gray-400 hover:bg-gray-500 text-white transition-colors"
                      >
                          Close
                      </Button>

                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-4 py-2 border bg-[#43a047] text-white hover:bg-[#2e7d32] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                          {isSubmitting ? "Saving..." : "Submit"}
                      </Button>
                  </div>
              </form>
          </div>
      </div>
    );
};