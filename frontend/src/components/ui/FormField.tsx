import type { FC, ReactNode } from "react";

type FormFieldProps = {
  htmlFor: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export const FormField: FC<FormFieldProps> = ({ htmlFor, label, error, children, }) => (
  <div>
    <label htmlFor={htmlFor} className="block mb-1 text-gray-700">
      {label}
    </label>
    {children}
    {error && <span className="text-red-500 text-xs">{error}</span>}
  </div>
);