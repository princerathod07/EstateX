import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import { Bell, X } from "lucide-react";
import notificationServices from "../services/notificationServices";
import { API_BASE_URL } from "../utils/config";

function NotificationBell() {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showPanel, setShowPanel] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Close panel on outside click or Escape
  useEffect(() => {
    if (!showPanel) return;

    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowPanel(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setShowPanel(false);
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [showPanel]);

  useEffect(() => {
    let socket;
    const token = sessionStorage.getItem("estatex_token");

    if (!token) {
      setLoading(false);
      return;
    }

    const loadNotifications = async () => {
      try {
        setError("");
        const [notificationResponse, countResponse] = await Promise.all([
          notificationServices.getNotifications(),
          notificationServices.getUnreadCount(),
        ]);
        setNotifications(notificationResponse.data.notifications || []);
        setUnreadCount(countResponse.data.unreadCount || 0);
      } catch (err) {
        setError("Unable to load notifications.");
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();

    socket = io(API_BASE_URL, { auth: { token } });

    socket.on("newNotification", (notification) => {
      setNotifications((previous) => {
        if (previous.some((item) => item._id === notification._id)) {
          return previous;
        }
        return [notification, ...previous];
      });
      if (!notification.isRead) {
        setUnreadCount((previous) => previous + 1);
      }
    });

    return () => socket?.disconnect();
  }, []);

  const handleMarkAsRead = async (notification) => {
    if (notification.isRead) return;
    await notificationServices.markAsRead(notification._id);
    setNotifications((prev) =>
      prev.map((item) =>
        item._id === notification._id ? { ...item, isRead: true } : item
      )
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const handleNotificationClick = async (notification) => {
    try {
      await handleMarkAsRead(notification);
    } catch (err) {
      console.error("Could not mark notification as read:", err);
    }

    setShowPanel(false);

        if (notification.type === "NEW_MATCHING_PROPERTY") {
      const propertyId =
        notification.relatedProperty?._id || notification.relatedProperty;
      if (propertyId) navigate(`/property/${propertyId}`);
    } else if (notification.type === "NEW_INQUIRY") {
      navigate("/received-inquiries");
    } else if (
      notification.type?.includes("VISIT") ||
      notification.type?.includes("OFFER")
    ) {
      navigate("/transactions");
    } else if (notification.type === "NEW_PROPERTY_REPORT") {
      navigate("/admin?section=reports");
    } else if (notification.type === "ACCOUNT_STATUS_UPDATE") {
      navigate("/dashboard");
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationServices.markAllAsRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch {
      setError("Unable to update notifications.");
    }
  };

  const handleDelete = async (id, isRead) => {
    try {
      await notificationServices.deleteNotification(id);
      setNotifications((prev) => prev.filter((item) => item._id !== id));
      if (!isRead) setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      setError("Unable to delete notification.");
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="notification-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="notification-bell"
        onClick={() => setShowPanel((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={showPanel}
      >
        <Bell size={20} strokeWidth={2} />
        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {showPanel && (
        <div className="notification-panel" role="region" aria-label="Notifications">
          <div className="notification-panel-header">
            <div>
              <h3>Notifications</h3>
              <span>{unreadCount} unread</span>
            </div>
            <button
              type="button"
              className="notification-close"
              onClick={() => setShowPanel(false)}
              aria-label="Close notifications"
            >
              <X size={16} />
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              className="mark-all-read"
              onClick={handleMarkAllAsRead}
            >
              Mark all as read
            </button>
          )}

          {error && <p className="notification-error">{error}</p>}

          <div className="notification-list">
            {loading ? (
              <p className="notification-empty">Loading notifications...</p>
            ) : notifications.length === 0 ? (
              <p className="notification-empty">
                You're all caught up. No notifications yet.
              </p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`notification-item ${
                    notification.isRead ? "read" : "unread"
                  }`}
                >
                  <button
                    type="button"
                    className="notification-content"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <strong>{notification.title}</strong>
                    <p>{notification.message}</p>
                    <small>{formatDate(notification.createdAt)}</small>
                  </button>
                  <button
                    type="button"
                    className="notification-delete"
                    onClick={() =>
                      handleDelete(notification._id, notification.isRead)
                    }
                    aria-label="Delete notification"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;