// Path: src/components/layout/HomeButton.tsx
// ============================================================

import { Home } from "lucide-react"
import { useNavigate } from "react-router-dom"

interface HomeButtonProps {
  onHome?: () => void  // Layout se sidebar wapas kholne ke liye
}

const HomeButton = ({ onHome }: HomeButtonProps) => {
  const navigate = useNavigate()

  const handleClick = () => {
    onHome?.()        // sidebar wapas show karo
    navigate("/")     // dashboard pe bhejo
  }

  return (
    <button
      onClick={handleClick}
      className="
        fixed top-5 right-5
        bg-blue-600 text-white
        p-3 rounded-full
        shadow-lg
        hover:bg-blue-700
        transition-all duration-200
        z-50
      "
      title="Go to Dashboard"
    >
      <Home size={20} />
    </button>
  )
}

export default HomeButton