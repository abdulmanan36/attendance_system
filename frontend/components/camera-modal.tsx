"use client"

import { useRef, useState, useCallback, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Camera, RefreshCw, Check, Loader2 } from "lucide-react"

interface CameraModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCapture: (imageData: string) => void
  title?: string
  description?: string
}

export function CameraModal({
  open,
  onOpenChange,
  onCapture,
  title = "Mark Attendance",
  description = "Position your face in the frame and capture",
}: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startCamera = useCallback(async () => {
    try {
      setError(null)
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
    } catch (err) {
      setError("Unable to access camera. Please grant camera permissions.")
      console.error("Camera error:", err)
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
  }, [stream])

  useEffect(() => {
    let mounted = true

    const initCamera = async () => {
      try {
        setError(null)
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 480 },
        })
        if (mounted) {
          setStream(mediaStream)
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream
          }
        } else {
          // Cleanup if component unmounted during init
          mediaStream.getTracks().forEach(track => track.stop())
        }
      } catch (err) {
        if (mounted) {
          setError("Unable to access camera. Please grant camera permissions.")
          console.error("Camera error:", err)
        }
      }
    }

    if (open && !stream && !capturedImage) {
      initCamera()
    } else if (!open) {
      // Cleanup when closed
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
        setStream(null)
      }
      setCapturedImage(null)
      setError(null)
    }

    return () => {
      mounted = false
    }
  }, [open, stream, capturedImage])

  // Separate effect for cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [stream])

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(video, 0, 0)
        const imageData = canvas.toDataURL("image/jpeg", 0.8)
        setCapturedImage(imageData)
      }
    }
  }

  const retake = () => {
    setCapturedImage(null)
  }

  const confirmCapture = async () => {
    if (capturedImage) {
      setIsProcessing(true)
      // Simulate API call to face recognition model
      // await new Promise((resolve) => setTimeout(resolve, 2000))
      onCapture(capturedImage)
      setIsProcessing(false)
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">{title}</DialogTitle>
          <DialogDescription className="text-muted-foreground">{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-secondary">
            {error ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center p-4">
                  <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">{error}</p>
                  <Button variant="outline" size="sm" className="mt-2 bg-transparent" onClick={startCamera}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retry
                  </Button>
                </div>
              </div>
            ) : capturedImage ? (
              <img src={capturedImage || "/placeholder.svg"} alt="Captured" className="h-full w-full object-cover" />
            ) : (
              <>
                <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-48 border-2 border-primary rounded-full opacity-50" />
                </div>
              </>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          {isProcessing && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing face recognition...
            </div>
          )}

          <div className="flex justify-center gap-3">
            {!capturedImage ? (
              <Button
                onClick={capturePhoto}
                disabled={!stream || !!error}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Camera className="h-4 w-4 mr-2" />
                Capture
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={retake}
                  disabled={isProcessing}
                  className="border-border bg-transparent"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retake
                </Button>
                <Button
                  onClick={confirmCapture}
                  disabled={isProcessing}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4 mr-2" />
                  )}
                  Confirm
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
