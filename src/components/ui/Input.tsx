"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  showPasswordToggle?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  id,
  className = "",
  type,
  showPasswordToggle,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === "password";
  const canToggle = showPasswordToggle !== undefined ? showPasswordToggle : isPasswordField;

  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
  const computedType = canToggle && isPasswordField ? (showPassword ? "text" : "password") : type;

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-zinc-300">
          {label}
        </label>
      )}
      <div className="relative w-full">
        <input
          id={inputId}
          type={computedType}
          className={`w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border ${
            error ? "border-red-500 focus:ring-red-500" : "border-zinc-700 focus:border-emerald-500 focus:ring-emerald-500"
          } text-zinc-100 placeholder-zinc-500 text-sm focus:outline-none focus:ring-1 transition-all ${
            canToggle && isPasswordField ? "pr-10" : ""
          } ${className}`}
          {...props}
        />
        {canToggle && isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 focus:outline-none p-1 transition-colors"
            title={showPassword ? "Hide password" : "Show password"}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error ? (
        <span className="text-xs text-red-400 font-medium">{error}</span>
      ) : helperText ? (
        <span className="text-xs text-zinc-500">{helperText}</span>
      ) : null}
    </div>
  );
};
