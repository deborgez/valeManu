"use client";

import { formatCpfCnpj } from "@/lib/masks";
import { InputHTMLAttributes } from "react";

export default function CpfInput({
  className,
  defaultValue,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange">) {
  return (
    <input
      {...props}
      type="text"
      placeholder="CPF ou CNPJ"
      defaultValue={
        typeof defaultValue === "string" ? formatCpfCnpj(defaultValue) : ""
      }
      onChange={(e) => {
        e.target.value = formatCpfCnpj(e.target.value);
      }}
      className={className}
    />
  );
}
