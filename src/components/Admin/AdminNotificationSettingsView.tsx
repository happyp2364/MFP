import React, { useState, useEffect } from 'react';
import { Bell, Smartphone, ShieldCheck, CheckCircle2, AlertCircle, Send, RefreshCw, HelpCircle, Laptop } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { registerAdminNotificationDevice, sendTestPushToServer } from '../../lib/fcm';
import { collection, getDocs, getFirestore, query, where } from 'firebase/firestore';
import { app, auth } from '../../lib/firebase';

export const AdminNotificationSettingsView: React.FC = () => {
  const { showToast } = useStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(true);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');
  const [registeredDevices, setRegisteredDevices] = useState<any[]>([]);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);
  const [deviceLabel, setDeviceLabel] = useState<string>('Admin Browser Device');
  const [lastNotificationStatus, setLastNotificationStatus] = useState<string>('No test notifications sent yet this session.');
  const [isLoadingDevices, setIsLoadingDevices] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
    fetchAdminDevices();
  }, []);

  const fetchAdminDevices = async () => {
    try {
      setIsLoadingDevices(true);
      const db = getFirestore(app);
      const user = auth.currentUser;
      if (!user) {
        setRegisteredDevices([]);
        return;
      }

      const q = query(collection(db, 'admin_notification_devices'), where('adminUid', '==', user.uid));
      const snap = await getDocs(q);
      const list: any[] = [];
      snap.forEach(d => list.push(d.data()));
      setRegisteredDevices(list || []);
    } catch (e) {
      console.warn('Failed to fetch admin devices:', e);
      setRegisteredDevices([]);
    } finally {
      setIsLoadingDevices(false);
    }
  };

  const handleRegisterDevice = async () => {
    try {
      setIsRegistering(true);
      const res = await registerAdminNotificationDevice(deviceLabel);
      if (res.success) {
        showToast('Device successfully registered for push notifications!', 'success');
        setPermissionStatus(Notification.permission);
        await fetchAdminDevices();
      } else {
        showToast(res.message || 'Failed to register device.', 'error');
      }
    } catch (err: any) {
      showToast(err?.message || 'Error registering device.', 'error');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleSendTestNotification = async () => {
    try {
      setIsSendingTest(true);
      const devices = registeredDevices || [];
      const token = localStorage.getItem('mfp_admin_fcm_token') || (devices.length > 0 ? devices[0]?.fcmToken : null);
      if (!token) {
        showToast('No registered FCM token found on this device. Please register this device first.', 'error');
        setIsSendingTest(false);
        return;
      }

      const res = await sendTestPushToServer(token);
      if (res.success) {
        showToast('Test push notification dispatched successfully!', 'success');
        setLastNotificationStatus(`Success: ${res.message} at ${new Date().toLocaleTimeString()}`);
      } else {
        showToast(res.message || 'Test notification failed.', 'error');
        setLastNotificationStatus(`Error: ${res.message}`);
      }
    } catch (err: any) {
      showToast(err?.message || 'Error sending test notification.', 'error');
      setLastNotificationStatus(`Error: ${err?.message}`);
    } finally {
      setIsSendingTest(false);
    }
  };

  const safeDevices = registeredDevices || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-[#0B8F63] to-emerald-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-extrabold tracking-wide uppercase">
            <Bell className="w-3.5 h-3.5" />
            <span>Mobile Push Notifications</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif-heading font-extrabold tracking-tight">
            Admin Order Push Alerts
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm max-w-xl">
            Receive instant push notifications on your mobile device or browser whenever a genuine new customer order is successfully placed, even when the dashboard is closed.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] text-emerald-200 font-bold uppercase tracking-wider">Registered Devices</p>
            <p className="text-xl font-extrabold">{safeDevices.length} Active</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Configuration Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200/90 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0B8F63] flex items-center justify-center border border-emerald-200">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-neutral-900">Notification Preferences</h3>
                  <p className="text-xs text-neutral-500">Configure device permission and test alert routing</p>
                </div>
              </div>

              {/* Master Toggle */}
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0B8F63]"></div>
              </label>
            </div>

            {/* Status Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80 space-y-1">
                <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Browser Permission</span>
                <div className="flex items-center gap-2">
                  {permissionStatus === 'granted' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#0B8F63]" />
                      <span className="text-xs font-extrabold text-[#0B8F63] capitalize">Granted</span>
                    </>
                  ) : permissionStatus === 'denied' ? (
                    <>
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                      <span className="text-xs font-extrabold text-rose-600 capitalize">Denied (Check browser settings)</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      <span className="text-xs font-extrabold text-amber-600 capitalize">Not Requested / Default</span>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80 space-y-1">
                <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Last Notification Status</span>
                <p className="text-xs font-bold text-neutral-800 truncate" title={lastNotificationStatus}>
                  {lastNotificationStatus}
                </p>
              </div>
            </div>

            {/* Device Registration Form */}
            <div className="space-y-4 pt-4 border-t border-neutral-100">
              <h4 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider">Device Registration</h4>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={deviceLabel}
                  onChange={(e) => setDeviceLabel(e.target.value)}
                  placeholder="e.g. Viju Bhai's Samsung Phone / Admin Laptop"
                  className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 text-xs font-bold text-neutral-900 outline-none focus:ring-2 focus:ring-[#0B8F63]"
                />
                <button
                  onClick={handleRegisterDevice}
                  disabled={isRegistering || !notificationsEnabled}
                  className="bg-[#0B8F63] hover:bg-[#086F4C] text-white px-6 py-2.5 rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isRegistering ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Smartphone className="w-4 h-4" />}
                  <span>Register This Device</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={handleSendTestNotification}
                  disabled={isSendingTest || safeDevices.length === 0}
                  className="bg-neutral-900 hover:bg-neutral-800 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold shadow-sm transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isSendingTest ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-emerald-400" />}
                  <span>Send Test Notification</span>
                </button>

                <button
                  onClick={fetchAdminDevices}
                  disabled={isLoadingDevices}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDevices ? 'animate-spin' : ''}`} />
                  <span>Refresh Devices</span>
                </button>
              </div>
            </div>

            {/* Registered Devices List */}
            <div className="space-y-3 pt-4 border-t border-neutral-100">
              <h4 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider">Authorized Admin Devices ({safeDevices.length})</h4>
              {safeDevices.length === 0 ? (
                <div className="p-4 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200 text-center text-xs text-neutral-500">
                  No devices registered yet. Tap "Register This Device" above to authorize this browser/phone.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {safeDevices.map((dev, idx) => (
                    <div key={dev?.id || idx} className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl border border-neutral-200/80 text-xs">
                      <div className="flex items-center gap-2.5 truncate">
                        <Laptop className="w-4 h-4 text-[#0B8F63] shrink-0" />
                        <div>
                          <p className="font-extrabold text-neutral-900">{dev?.deviceLabel || 'Admin Device'}</p>
                          <p className="text-[10px] text-neutral-400 font-mono truncate">{dev?.fcmToken ? dev.fcmToken.substring(0, 24) : ''}...</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">Active</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Setup Guide Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-neutral-200/90 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-neutral-100">
              <HelpCircle className="w-5 h-5 text-[#0B8F63]" />
              <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider">Mobile Setup Guide</h3>
            </div>

            <div className="space-y-3 text-xs text-neutral-600">
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200/80 space-y-1">
                <p className="font-extrabold text-emerald-900">📱 Android Installation</p>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-emerald-800">
                  <li>Open site in Chrome or installed PWA.</li>
                  <li>Sign in as Admin.</li>
                  <li>Tap <b>Register This Device</b>.</li>
                  <li>Allow browser notifications prompt.</li>
                </ol>
              </div>

              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/80 space-y-1">
                <p className="font-extrabold text-amber-900">🍏 iOS / iPhone Guide</p>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-amber-800">
                  <li>Open site in Safari.</li>
                  <li>Tap Share → <b>Add to Home Screen</b>.</li>
                  <li>Open the PWA app from your home screen.</li>
                  <li>Tap <b>Register This Device</b> & Allow.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
