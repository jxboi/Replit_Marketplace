import { useState } from 'react'
import CategoryFilter from '../CategoryFilter'

export default function CategoryFilterExample() {
  const [selected, setSelected] = useState("All")
  
  return (
    <CategoryFilter 
      selected={selected} 
      onSelect={(category) => {
        setSelected(category)
        console.log('Selected category:', category)
      }} 
    />
  )
}
