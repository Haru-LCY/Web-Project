"use client"

import  React from "react"
import { useState,useEffect } from "react"

class ImageWithFallbackProps {
    src: string
    alt?: string
    className?: string
}

const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({ src, alt = "Image", className = "" }) => {
    const [imageError, setImageError] = useState(false)
    const [imageLoading, setImageLoading] = useState(true)

    const handleImageError = () => {
        setImageError(true)
        setImageLoading(false)
    }

    const handleImageLoad = () => {
        setImageError(false)
        setImageLoading(false)
    }

    useEffect(() => {
        setImageError(false)
        setImageLoading(true)
    }, [src])

    // 如果图片加载失败，显示默认占位符
    if (imageError) {
        return (
            <div className={`relative ${className}`}>
                <div className="h-40 bg-gradient-to-r from-amber-100 to-amber-200 flex items-center justify-center">
                    <span className="text-6xl" role="img" aria-label="cake">
                        🍰
                    </span>
                </div>
            </div>
        )
    }

    return (
        <div className={`relative ${className}`}>
            {imageLoading && (
                <div className="h-40 bg-gradient-to-r from-amber-100 to-amber-200 flex items-center justify-center animate-pulse">
          <span className="text-6xl" role="img" aria-label="cake">
            🍰
          </span>
                </div>
            )}
            <img
                src={src || "/placeholder.svg"}
                alt={alt}
                onError={handleImageError}
                onLoad={handleImageLoad}
                className={`${imageLoading ? "hidden" : "block"} w-full h-40 object-cover`}
            />
        </div>
    )
}

export default ImageWithFallback
