
import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import notificationServices from "../services/notificationServices";

function NotificationBell() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showPanel, setShowPanel] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load notifications and establish Socket.IO connection
  useEffect(() => {
    let socket;

    const loadNotifications = async () => {
      try {
        setError("");

        const [notificationResponse, countResponse] =
          await Promise.all([
            notificationServices.getNotifications(),
            notificationServices.getUnreadCount(),
          ]);

        setNotifications(
          notificationResponse.data.notifications || []
        );

        setUnreadCount(
          countResponse.data.unreadCount || 0
        );
      } catch (err) {
        setError("Unable to load notifications.");
        console.error("Notification loading error:", err);
      } finally {
        setLoading(false);
      }
    };

    const token = sessionStorage.getItem("estatex_token");

    if (!token) {
      setLoading(false);
      return;
    }

    loadNotifications();

    socket = io("http://localhost:5000", {
      auth: {
        token,
      },
    });

    // Receive new real-time notifications
    socket.on("newNotification", (notification) => {
      setNotifications((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === notification._id
        );

        if (alreadyExists) {
          return previous;
        }

        return [notification, ...previous];
      });

      if (!notification.isRead) {
        setUnreadCount((previous) => previous + 1);
      }
    });

    socket.on("connect_error", (err) => {
      console.error("Notification socket error:", err.message);
    });

    return () => {
      socket?.disconnect();
    };
  }, []);

  // Mark one notification as read
  const handleMarkAsRead = async (notification) => {
    if (notification.isRead) return;

    try {
      await notificationServices.markAsRead(notification._id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );
    } catch (err) {
      setError("Unable to update notification.");
      throw err;
    }
  };

  // Handle notification click and navigation
  const handleNotificationClick = async (notification) => {
    // Mark notification as read first
    try {
      await handleMarkAsRead(notification);
    } catch (err) {
      // Do not prevent navigation if marking as read fails
      console.error("Could not mark notification as read:", err);
    }

    // Close notification panel
    setShowPanel(false);

    // Navigate to the related property
    if (notification.type === "NEW_MATCHING_PROPERTY") {
      const propertyId =
        notification.relatedProperty?._id ||
        notification.relatedProperty;

      if (propertyId) {
        navigate(`/property/${propertyId}`);
      } else {
        setError("Property details are unavailable.");
      }
    }
    if (notification.type === "NEW_INQUIRY") {
      navigate("/received-inquiries");
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      await notificationServices.markAllAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError("Unable to update notifications.");
    }
  };

  // Delete a notification
  const handleDelete = async (id, isRead) => {
    try {
      await notificationServices.deleteNotification(id);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (!isRead) {
        setUnreadCount((previous) =>
          Math.max(0, previous - 1)
        );
      }
    } catch (err) {
      setError("Unable to delete notification.");
    }
  };

  // Format notification date
  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="notification-wrapper">
      {/* Notification Bell */}
      <button
        type="button"
        className="notification-bell"
        onClick={() => setShowPanel((previous) => !previous)}
        aria-label="Notifications"
        aria-expanded={showPanel}
      >
        <span className="notification-bell-icon">🔔</span>

        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {showPanel && (
        <div className="notification-panel">

          {/* Header */}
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
              ×
            </button>
          </div>

          {/* Mark All as Read */}
          {unreadCount > 0 && (
            <button
              type="button"
              className="mark-all-read"
              onClick={handleMarkAllAsRead}
            >
              Mark all as read
            </button>
          )}

          {/* Error */}
          {error && (
            <p className="notification-error">{error}</p>
          )}

          {/* Notification List */}
          <div className="notification-list">
            {loading ? (
              <p className="notification-empty">
                Loading notifications...
              </p>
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
                  {/* Click notification to open related property */}
                  <button
                    type="button"
                    className="notification-content"
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                  >
                    <strong>{notification.title}</strong>

                    <p>{notification.message}</p>

                    <small>
                      {formatDate(notification.createdAt)}
                    </small>
                  </button>

                  {/* Delete notification */}
                  <button
                    type="button"
                    className="notification-delete"
                    onClick={() =>
                      handleDelete(
                        notification._id,
                        notification.isRead
                      )
                    }
                    aria-label="Delete notification"
                  >
                    ×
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
