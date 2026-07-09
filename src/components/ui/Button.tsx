// 👉 React import (types ke liye)
import React from "react"

// 👉 Button ke props define kar rahe hain (TypeScript)
type ButtonProps = {
  children: React.ReactNode          // Button ke andar jo content hoga (text / icon)
  onClick?: () => void               // Click hone par function (optional)
  variant?: "primary" | "danger" | "success" // Button ka type (color)
  className?: string                 // Extra styling add karne ke liye
  type?: "button" | "submit" | "reset" // Form use ke liye
}

// 👉 Reusable Button Component
const Button = ({
  children,
  onClick,
  variant = "primary",   // default variant = primary
  className = "",
  type = "button",
}: ButtonProps) => {

  // 👉 Common base styles (har button me same)
  const baseStyles =
    "px-4 py-2 rounded-xl font-semibold transition-all duration-200"

  // 👉 Variant ke according styling
  const variantStyles = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    danger: "bg-red-500 text-white hover:bg-red-600",
    success: "bg-green-500 text-white hover:bg-green-600",
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
    >
      {children}
    </button>
  )
}

// 👉 Export so that we can use it anywhere
export default Button