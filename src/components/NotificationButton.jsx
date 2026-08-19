import { useState } from "react"
import API_URL from "../api"

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat(
    (4 - (base64String.length % 4)) % 4
  )

  const base64 = (
    base64String + padding
  )
    .replace(/-/g, "+")
    .replace(/_/g, "/")

  const rawData = window.atob(base64)

  return Uint8Array.from(
    [...rawData].map((char) => char.charCodeAt(0))
  )
}

function NotificationButton() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const enableNotifications = async () => {
    setLoading(true)
    setMessage("")

    try {
      if (!("Notification" in window)) {
        throw new Error(
          "Notifications are not supported by this browser."
        )
      }

      if (!("serviceWorker" in navigator)) {
        throw new Error(
          "Service workers are not supported by this browser."
        )
      }

      if (!("PushManager" in window)) {
        throw new Error(
          "Push notifications are not supported by this browser."
        )
      }

      const permission =
        await Notification.requestPermission()

      if (permission !== "granted") {
        setMessage(
          "Notifications were not enabled."
        )
        return
      }

      const registration =
        await navigator.serviceWorker.register("/sw.js")

      let subscription =
        await registration.pushManager.getSubscription()

      if (!subscription) {
        const publicKey =
          import.meta.env.VITE_VAPID_PUBLIC_KEY

        if (!publicKey) {
          throw new Error(
            "VAPID public key is missing from the frontend .env file."
          )
        }

        subscription =
          await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey:
              urlBase64ToUint8Array(publicKey),
          })
      }

      const response = await fetch(
        `${API_URL}/api/notifications/subscribe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subscription,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to enable notifications."
        )
      }

      setMessage("🔔 Notifications enabled!")
    } catch (error) {
      console.error(
        "Notification setup error:",
        error
      )

      setMessage(
        error.message ||
          "Could not enable notifications."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end">
      <button
        onClick={enableNotifications}
        disabled={loading}
        className="rounded-full border border-gray-200 bg-white px-5 py-2 text-sm font-bold transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? "Enabling..."
          : "🔔 Notifications"}
      </button>

      {message && (
        <p className="mt-2 max-w-xs text-right text-xs font-semibold text-gray-500">
          {message}
        </p>
      )}
    </div>
  )
}

export default NotificationButton



