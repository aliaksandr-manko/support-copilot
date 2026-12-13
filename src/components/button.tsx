import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "border border-teal bg-teal text-white hover:bg-teal/90",
  ghost: "border border-line bg-white text-ink hover:bg-paper",
  danger: "border border-rose-800 bg-rose-800 text-white hover:bg-rose-900",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-md px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    />
  );
}
