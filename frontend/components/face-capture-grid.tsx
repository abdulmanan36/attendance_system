"use client"

import { useRef, useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Camera, X, Check, Upload } from "lucide-react"

interface FaceCaptureGridProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  maxImages?: number
}

export function FaceCaptureGrid({ images, onImagesChange, maxImages = 6 }: FaceCaptureGridProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  // Helper to convert file to base64
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = (error) => reject(error)
    })
  }
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [activeSlot, setActiveSlot] = useState<number | null>(null)

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
      setIsCameraActive(true)
    } catch (err) {
      console.error("Camera error:", err)
      alert("Unable to access camera. Please grant camera permissions.")
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
    setIsCameraActive(false)
    setActiveSlot(null)
  }, [stream])

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [stream])

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current && activeSlot !== null) {
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(video, 0, 0)
        const imageData = canvas.toDataURL("image/jpeg", 0.8)
        const newImages = [...images]
        newImages[activeSlot] = imageData
        onImagesChange(newImages)
        stopCamera()
      }
    }
  }

  const startCaptureForSlot = (slotIndex: number) => {
    setActiveSlot(slotIndex)
    startCamera()
  }

  const removeImage = (index: number) => {
    const newImages = [...images]
    newImages[index] = ""
    onImagesChange(newImages)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0]
    if (file) {
      try {
        const base64 = await convertFileToBase64(file)
        const newImages = [...images]
        newImages[index] = base64
        onImagesChange(newImages)
      } catch (error) {
        console.error("Error reading file:", error)
        alert("Failed to upload image")
      }
    }
  }

  const slots = Array.from({ length: maxImages }, (_, i) => images[i] || "")

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {slots.map((image, index) => (
          <div
            key={index}
            className="relative aspect-square rounded-lg border-2 border-dashed border-border bg-secondary/30 overflow-hidden"
          >
            {image ? (
              <>
                <img
                  src={image || "/placeholder.svg"}
                  alt={`Face ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 p-1 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-2 left-2 bg-primary/90 text-primary-foreground text-xs px-2 py-1 rounded">
                  <Check className="h-3 w-3 inline mr-1" />
                  Captured
                </div>
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                <button
                  type="button"
                  onClick={() => startCaptureForSlot(index)}
                  className="flex flex-col items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors p-4 rounded-lg w-full mb-2"
                >
                  <Camera className="h-8 w-8 mb-2" />
                  <span className="text-sm">Capture #{index + 1}</span>
                </button>
                
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, index)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Button variant="outline" size="sm" className="bg-transparent border-dashed border-border text-xs h-8">
                    <Upload className="h-3 w-3 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {isCameraActive && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg p-4 w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Capture Face Image #{(activeSlot ?? 0) + 1}</h3>
              <button onClick={stopCamera} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-secondary">
              <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-40 h-40 border-2 border-primary rounded-full opacity-50" />
              </div>
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <div className="flex justify-center gap-3">
              <Button variant="outline" onClick={stopCamera} className="border-border bg-transparent">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={capturePhoto} className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Camera className="h-4 w-4 mr-2" />
                Capture
              </Button>
            </div>
          </div>
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        Capture {maxImages} different angles of the employee&apos;s face for better recognition accuracy. Include front,
        left, right, and slightly tilted angles.
      </p>
    </div>
  )
}
