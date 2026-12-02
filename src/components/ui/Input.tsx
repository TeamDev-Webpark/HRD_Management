"use client";

import { Eye, EyeOff, X } from "lucide-react";
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  leftIcon?: ReactNode;
  onClear?: () => void;
}

export function Input({
  label,
  helperText,
  error,
  required,
  leftIcon,
  onClear,
  id,
  type = "text",
  value,
  className = "",
  disabled,
  readOnly,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const effectiveType = isPassword && showPassword ? "text" : type;
  const hasClear = Boolean(onClear && value !== undefined && String(value).length > 0 && !disabled && !readOnly);

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-[13.5px] font-semibold text-[#334155]">
          {label}
          {required && <span className="ml-0.5 text-[#DC2626]">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 text-[#64748B]">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          type={effectiveType}
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          className={`h-11 w-full rounded-xl border text-[15px] text-[#1E293B] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-3 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] ${
            leftIcon ? "pl-10" : "px-3.5"
          } ${isPassword || hasClear ? "pr-10" : leftIcon ? "pr-3.5" : ""} ${
            error
              ? "border-[#DC2626] bg-[#FEF2F2]/40 focus:bg-white focus:border-[#DC2626] focus:ring-[#DC2626]/15"
              : "border-[#CBD5E1] bg-[#F8FAFC]/60 hover:border-[#94A3B8] hover:bg-white focus:border-[#2563EB] focus:bg-white focus:ring-[#2563EB]/12"
          } ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            className="absolute right-3 rounded-lg p-1 text-[#64748B] hover:bg-[#E2E8F0]/60 hover:text-[#1E293B] cursor-pointer"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
        {!isPassword && hasClear && (
          <button
            type="button"
            tabIndex={-1}
            onClick={onClear}
            aria-label="ล้างข้อความ"
            className="absolute right-3 rounded-lg p-1 text-[#64748B] hover:bg-[#E2E8F0]/60 hover:text-[#1E293B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {error ? (
        <p className="text-[12.5px] font-medium text-[#DC2626]">{error}</p>
      ) : helperText ? (
        <p className="text-[12.5px] text-[#64748B]">{helperText}</p>
      ) : null}
    </div>
  );
}
