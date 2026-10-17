import React, { useState } from 'react';
import {
  Bell,
  X,
  Check,
  Trash2,
  Package,
  CheckCircle2,
  AlertCircle,
  Volume2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface AdminNotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminNotificationDrawer: React.FC<AdminNotificationDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { notifications, markNotificationRead, clearAllNotifications } = useStore();

  if (!isOpen) return null;

  const safeNotifications = notifications || [];
  const unreadCount = safeNotifications.filter((n) => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-neutral-200">
        
        {/* Header */}
        <div className="bg-amber-950 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Bell className="w-5 h-5 text-amber-300" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1.5 w-4 h-4 bg-red-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </div>
            <h3 className="font-serif font-bold text-sm text-amber-100">
              Real-Time Order Notifications
            </h3>
          </div>

          <div className="flex items-center space-x-2">
            {safeNotifications.length > 0 && (
              <button
                onClick={clearAllNotifications}
                className="text-xs text-amber-200/80 hover:text-white underline cursor-pointer"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="p-4 flex-1 overflow-y-auto space-y-3 text-xs">
          {safeNotifications.length === 0 ? (
            <div className="py-16 text-center text-neutral-400 space-y-2">
              <Bell className="w-12 h-12 mx-auto text-neutral-200" />
              <p className="font-semibold text-neutral-700">No Notifications Yet</p>
              <p className="text-[11px]">When customers place & pay for orders, live alerts will appear here with audio chime.</p>
            </div>
          ) : (
            safeNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                  n.read
                    ? 'bg-neutral-50 border-neutral-200 opacity-75'
                    : 'bg-amber-50/80 border-amber-300 shadow-sm relative'
                }`}
              >
                {!n.read && (
                  <span className="absolute top-3 right-3 w-2 h-2 bg-amber-600 rounded-full animate-ping" />
                )}

                <div className="flex items-center space-x-2 text-amber-900 font-bold">
                  <Package className="w-4 h-4 text-amber-600" />
                  <span>Order #{n.orderId}</span>
                  <span className="ml-auto text-[10px] text-neutral-400">
                    {new Date(n.timestamp || Date.now()).toLocaleTimeString()}
                  </span>
                </div>

                <div className="text-neutral-700 space-y-0.5">
                  <p><span className="font-semibold">Customer:</span> {n.customerName}</p>
                  <p><span className="font-semibold">Total:</span> ₹{n.totalAmount} ({n.productCount} items)</p>
                  <p><span className="font-semibold">Status:</span> <span className="text-emerald-700 font-bold">{n.paymentStatus}</span></p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
