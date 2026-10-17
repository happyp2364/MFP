import { getMessaging, getToken, onMessage, Messaging } from 'firebase/messaging';
import { doc, setDoc, getFirestore, serverTimestamp } from 'firebase/firestore';
import { app, auth } from './firebase';

let messagingInstance: Messaging | null = null;
try {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    messagingInstance = getMessaging(app);
  }
} catch (e) {
  console.warn('FCM Messaging initialization warning:', e);
}

export { messagingInstance };

export async function registerAdminNotificationDevice(deviceLabel: string = 'Admin Browser Device'): Promise<{ success: boolean; token?: string; message?: string }> {
  try {
    if (!messagingInstance) {
      return { success: false, message: 'Firebase Messaging is not supported in this browser/environment.' };
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { success: false, message: 'Notification permission was denied or not granted.' };
    }

    // Register service worker explicitly
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    }

    // Get FCM device token
    // Note: Provide valid VAPID key if configured in Firebase project console (Cloud Messaging Web configuration)
    const vapidKey = (window as any).__VAPID_KEY__ || undefined;
    const token = await getToken(messagingInstance, vapidKey ? { vapidKey } : undefined);

    if (!token) {
      return { success: false, message: 'Failed to retrieve FCM registration token.' };
    }

    const user = auth.currentUser;
    if (!user) {
      return { success: false, message: 'Admin user must be signed in to register a notification device.' };
    }

    const db = getFirestore(app);
    const deviceId = `dev_${user.uid}_${token.substring(0, 16)}`;
    const deviceRecord = {
      id: deviceId,
      adminUid: user.uid,
      adminEmail: user.email || '',
      fcmToken: token,
      deviceLabel: deviceLabel.trim() || 'Admin Browser Device',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      active: true,
      userAgent: navigator.userAgent,
    };

    await setDoc(doc(db, 'admin_notification_devices', deviceId), deviceRecord, { merge: true });
    localStorage.setItem('mfp_admin_fcm_token', token);

    return { success: true, token };
  } catch (err: any) {
    console.error('Error registering admin notification device:', err);
    return { success: false, message: err?.message || 'Failed to register notification device.' };
  }
}

export function onForegroundMessageListener(callback: (payload: any) => void) {
  if (!messagingInstance) return () => {};
  try {
    return onMessage(messagingInstance, (payload) => {
      callback(payload);
    });
  } catch (e) {
    console.warn('Foreground message listener error:', e);
    return () => {};
  }
}

export async function sendTestPushToServer(token: string, orderDetails?: { orderNumber: number; totalAmount: number; paymentMethod: string }): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch('/api/notifications/send-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        isTest: true,
        title: orderDetails ? `New Order Received — #${orderDetails.orderNumber}` : 'Test Notification — Marudhar Fashion Point',
        body: orderDetails ? `Total: ₹${orderDetails.totalAmount} | Payment: ${orderDetails.paymentMethod}` : 'Shop admin push notifications are successfully configured and active!',
        data: {
          url: '/admin?tab=orders'
        }
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'Server push notification failed');
    }

    return { success: true, message: json.messageId ? `Test notification sent successfully (ID: ${json.messageId})` : 'Test notification accepted by server.' };
  } catch (err: any) {
    console.error('Error sending test push to server:', err);
    return { success: false, message: err?.message || 'Failed to send test push notification.' };
  }
}
