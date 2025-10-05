import { useState } from 'react'
import ImageUpload from '../ImageUpload'

export default function ImageUploadExample() {
  const [imageUrl, setImageUrl] = useState("")
  
  return (
    <div className="max-w-md">
      <ImageUpload 
        value={imageUrl} 
        onChange={(url) => {
          setImageUrl(url)
          console.log('Image uploaded:', url.substring(0, 50) + '...')
        }} 
      />
    </div>
  )
}
