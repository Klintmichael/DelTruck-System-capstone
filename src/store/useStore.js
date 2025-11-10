import { create } from "zustand";
import { persist } from "zustand/middleware";
import * as supabaseService from "../services/supabaseService";
import { testConnection } from "../lib/supabase";

const useStore = create(
  persist(
    (set, get) => ({
      // Orders state
      orders: [],

      // Deliveries state (scanned orders with customer confirmation)
      deliveries: [],

      // Pending verifications (waiting for staff approval)
      pendingVerifications: [],

      // Notifications for users
      notifications: [],

      // Contact Information
      contactInfo: {
        phone: '',
        email: '',
        website: '',
        facebook: '',
        instagram: '',
        twitter: '',
        address: ''
      },

      // Set contact information
      setContactInfo: (contactInfo) => {
        set({ contactInfo });
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      // Users
      users: [
        {
          username: "admin",
          password: "admin123",
          email: "admin@shirleystrucking.com",
          fullName: "System Administrator",
          role: "admin",
          gender: "Male",
          birthday: "1990-01-01",
          phone: "+1-555-0100",
          address: "123 Admin St, City, State",
          bio: "Experienced system administrator overseeing operations.",
          picture: null,
        },
        {
          username: "staff",
          password: "staff123",
          email: "staff@shirleystrucking.com",
          fullName: "Staff Member",
          role: "Staff",
          gender: "Female",
          birthday: "1985-05-15",
          phone: "+1-555-0200",
          address: "456 Staff Ave, City, State",
          bio: "Dedicated staff member handling customer service and logistics.",
          picture: null,
        },
        {
          username: "driver",
          password: "driver123",
          email: "driver@shirleystrucking.com",
          fullName: "Delivery Driver",
          role: "Driver",
          gender: "Male",
          birthday: "1980-10-20",
          phone: "+1-555-0300",
          address: "789 Driver Rd, City, State",
          bio: "Reliable delivery driver with years of experience in safe transportation.",
          picture: null,
        },
        {
          username: "helper",
          password: "helper123",
          email: "helper@shirleystrucking.com",
          fullName: "Driver's Helper",
          role: "Helper",
          gender: "Female",
          birthday: "1995-03-10",
          phone: "+1-555-0400",
          address: "101 Helper Ln, City, State",
          bio: "Energetic helper assisting with deliveries and customer interactions.",
          picture: null,
        },
      ],

      // Current user
      currentUser: null,

      // Dev mode (for showing/hiding DevNavbar)
      isDevMode: false,

      // Supabase sync status
      isSupabaseEnabled: false,
      isSyncing: false,
      lastSyncTime: null,

      // Actions
      setCurrentUser: (user) => {
        console.log("👤 Store - Setting current user:", user);
        set({ currentUser: user });
      },

      toggleDevMode: () => set((state) => ({ isDevMode: !state.isDevMode })),

      // Initialize and sync with Supabase
      initSupabase: async () => {
        try {
          const isConnected = await testConnection();
          if (isConnected) {
            set({ isSupabaseEnabled: true });
            await get().syncFromSupabase();
            console.log("✅ Supabase initialized and synced");
          } else {
            console.warn("⚠️ Supabase not available, using localStorage only");
            set({ isSupabaseEnabled: false });
          }
        } catch (error) {
          console.error("❌ Error initializing Supabase:", error);
          set({ isSupabaseEnabled: false });
        }
      },

      // Sync data from Supabase to local state
      syncFromSupabase: async () => {
        if (!get().isSupabaseEnabled) return;
        
        try {
          set({ isSyncing: true });
          const data = await supabaseService.syncService.syncAll();
          
          set({
            users: data.users,
            orders: data.orders,
            deliveries: data.deliveries,
            pendingVerifications: data.pendingVerifications,
            notifications: data.notifications,
            contactInfo: data.contactInfo,
            lastSyncTime: new Date().toISOString(),
          });
          
          console.log("✅ Synced data from Supabase");
        } catch (error) {
          console.error("❌ Error syncing from Supabase:", error);
        } finally {
          set({ isSyncing: false });
        }
      },

      // Sync data to Supabase (after local updates)
      syncToSupabase: async () => {
        if (!get().isSupabaseEnabled) return;
        
        try {
          const state = get();
          
          // Sync users
          const currentUsers = state.users;
          const dbUsers = await supabaseService.userService.getAll().catch(() => []);
          const dbUsernames = new Set(dbUsers.map(u => u.username));
          
          for (const user of currentUsers) {
            if (dbUsernames.has(user.username)) {
              await supabaseService.userService.update(user.username, user).catch(console.error);
            } else {
              await supabaseService.userService.create(user).catch(console.error);
            }
          }
          
          // Sync orders
          const currentOrders = state.orders;
          const dbOrders = await supabaseService.orderService.getAll().catch(() => []);
          const dbOrderIds = new Set(dbOrders.map(o => o.id));
          
          for (const order of currentOrders) {
            if (dbOrderIds.has(order.id)) {
              await supabaseService.orderService.update(order.id, order).catch(console.error);
            } else {
              await supabaseService.orderService.create(order).catch(console.error);
            }
          }
          
          // Remove deleted orders
          const currentOrderIds = new Set(currentOrders.map(o => o.id));
          for (const dbOrder of dbOrders) {
            if (!currentOrderIds.has(dbOrder.id)) {
              await supabaseService.orderService.delete(dbOrder.id).catch(console.error);
            }
          }
          
          // Sync deliveries
          const currentDeliveries = state.deliveries;
          const dbDeliveries = await supabaseService.deliveryService.getAll().catch(() => []);
          const dbDeliveryIds = new Set(dbDeliveries.map(d => d.id));
          
          for (const delivery of currentDeliveries) {
            if (dbDeliveryIds.has(delivery.id)) {
              await supabaseService.deliveryService.update(delivery.id, delivery).catch(console.error);
            } else {
              await supabaseService.deliveryService.create(delivery).catch(console.error);
            }
          }
          
          // Sync pending verifications
          const currentPending = state.pendingVerifications;
          const dbPending = await supabaseService.pendingVerificationService.getAll().catch(() => []);
          const dbPendingIds = new Set(dbPending.map(p => p.id));
          
          for (const pending of currentPending) {
            if (!dbPendingIds.has(pending.id)) {
              await supabaseService.pendingVerificationService.create(pending).catch(console.error);
            }
          }
          
          // Remove verified/processed pending verifications
          for (const dbPendingItem of dbPending) {
            if (!currentPending.find(p => p.id === dbPendingItem.id)) {
              await supabaseService.pendingVerificationService.delete(dbPendingItem.id).catch(console.error);
            }
          }
          
          // Sync notifications
          const currentNotifications = state.notifications;
          const dbNotifications = await supabaseService.notificationService.getAll().catch(() => []);
          const dbNotificationIds = new Set(dbNotifications.map(n => n.id));
          
          for (const notification of currentNotifications) {
            if (dbNotificationIds.has(notification.id)) {
              await supabaseService.notificationService.update(notification.id, notification).catch(console.error);
            } else {
              await supabaseService.notificationService.create(notification).catch(console.error);
            }
          }
          
          // Sync contact info
          if (state.contactInfo) {
            await supabaseService.contactInfoService.update(state.contactInfo).catch(console.error);
          }
          
          console.log("✅ Synced data to Supabase");
        } catch (error) {
          console.error("❌ Error syncing to Supabase:", error);
        }
      },

      // Order actions
      createOrder: (order) =>
        set((state) => {
          const orderId = `ORD-${Date.now()}`;
          const qrCodeUrl = `${window.location.origin}/?page=delivery-received&data=${encodeURIComponent(JSON.stringify({ ...order, id: orderId }))}`;
          const newOrder = {
            ...order,
            id: orderId,
            status: "pending",
            createdAt: new Date().toISOString(),
            qrCode: qrCodeUrl, // Full QR code URL for customer scanning
          };

          console.log('📦 Store: Creating new order:', {
            orderId: newOrder.id,
            customerName: newOrder.customerName,
            driverName: newOrder.driverName,
            helperName: newOrder.helperName,
            status: newOrder.status
          });

          // Create notifications for ALL drivers and ALL helpers
          // Get all driver and helper users
          const allDrivers = state.users.filter(u => u.role?.toLowerCase() === 'driver');
          const allHelpers = state.users.filter(u => u.role?.toLowerCase() === 'helper');
          
          const newNotifications = [];
          
          // Create notification for each driver
          allDrivers.forEach((driver, index) => {
            newNotifications.push({
              id: `NOTIF-${Date.now()}-driver-${index}`,
              type: 'new_order',
              message: `New delivery order available: ${order.customerName} - ${order.productName}`,
              orderId: newOrder.id,
              recipientRole: 'driver',
              recipientName: driver.fullName,
              recipientUsername: driver.username,
              createdAt: new Date().toISOString(),
              read: false,
            });
          });
          
          // Create notification for each helper
          allHelpers.forEach((helper, index) => {
            newNotifications.push({
              id: `NOTIF-${Date.now()}-helper-${index}`,
              type: 'new_order',
              message: `New delivery order available: ${order.customerName} - ${order.productName}`,
              orderId: newOrder.id,
              recipientRole: 'helper',
              recipientName: helper.fullName,
              recipientUsername: helper.username,
              createdAt: new Date().toISOString(),
              read: false,
            });
          });

          console.log('📬 Store: Creating notifications for all drivers and helpers:', {
            driversCount: allDrivers.length,
            helpersCount: allHelpers.length,
            totalNotifications: newNotifications.length
          });

          const result = {
            orders: [...state.orders, newOrder],
            notifications: [...state.notifications, ...newNotifications],
            lastUpdate: new Date().toISOString(), // Trigger real-time update
          };
          
          // Sync to Supabase in the background
          setTimeout(() => {
            get().syncToSupabase();
          }, 100);
          
          return result;
        }),

      updateOrder: (orderId, updates) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, ...updates } : order
          ),
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        }));
        
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      // Delete order
      deleteOrder: (orderId) =>
        set((state) => {
          // Remove order
          const updatedOrders = state.orders.filter((order) => order.id !== orderId);
          
          // Remove related notifications for this order
          const updatedNotifications = state.notifications.filter(
            (notification) => notification.orderId !== orderId
          );
          
          // Remove from pending verifications if exists
          const updatedPendingVerifications = state.pendingVerifications.filter(
            (verification) => verification.orderId !== orderId
          );
          
          const result = {
            orders: updatedOrders,
            notifications: updatedNotifications,
            pendingVerifications: updatedPendingVerifications,
            lastUpdate: new Date().toISOString(), // Trigger real-time update
          };
          
          // Sync to Supabase in the background
          setTimeout(() => {
            get().syncToSupabase();
          }, 100);
          
          return result;
        }),

      // Helper submits delivery confirmation (creates pending verification for staff)
      submitDeliveryConfirmation: (orderId, deliveryData) => {
        console.log("🚚 Store - submitDeliveryConfirmation called:", {
          orderId,
          customerName: deliveryData.customerName,
          hasProof: !!deliveryData.proofOfDelivery,
          proofLength: deliveryData.proofOfDelivery?.length || 0,
        });

        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return;

        const pendingVerification = {
          id: orderId,
          orderId,
          customerName: deliveryData.customerName,
          customerPhone: deliveryData.customerPhone || order.customerPhone,
          customerAddress: deliveryData.customerAddress || order.customerAddress,
          productName: order.productName,
          quantity: order.quantity,
          driverName: order.driverName,
          helperName: order.helperName,
          proofOfDelivery: deliveryData.proofOfDelivery,
          submittedBy: deliveryData.submittedBy || 'helper',
          submittedAt: new Date().toISOString(),
          status: 'pending',
        };

        // Create notification for staff
        const staffNotification = {
          id: `NOTIF-${Date.now()}-staff`,
          type: 'delivery_submitted',
          message: `Delivery confirmation submitted for ${deliveryData.customerName} - ${order.productName}`,
          orderId,
          recipientRole: 'staff',
          createdAt: new Date().toISOString(),
          read: false,
        };

        set((state) => ({
          pendingVerifications: [...state.pendingVerifications, pendingVerification],
          notifications: [...state.notifications, staffNotification],
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        }));

        console.log("✅ Store - Delivery confirmation submitted for staff verification");
        
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      // Staff verifies the delivery
      verifyDelivery: (deliveryId, approved, notes = "") => {
        console.log("👨‍💼 Store - verifyDelivery called:", {
          deliveryId,
          approved,
        });

        const verification = get().pendingVerifications.find(
          (v) => v.id === deliveryId
        );

        if (!verification) {
          console.error("❌ Store - Verification not found:", deliveryId);
          return;
        }

        console.log("📦 Store - Found verification:", {
          id: verification.id,
          customerName: verification.customerName,
          hasProof: !!verification.proofOfDelivery,
          proofLength: verification.proofOfDelivery?.length || 0,
        });

        const status = approved ? "completed" : "rejected";
        const verifiedDelivery = {
          ...verification,
          status,
          verifiedAt: new Date().toISOString(),
          verificationNotes: notes,
        };

        console.log("✅ Store - Creating verified delivery:", {
          id: verifiedDelivery.id,
          status: verifiedDelivery.status,
          hasProof: !!verifiedDelivery.proofOfDelivery,
          proofLength: verifiedDelivery.proofOfDelivery?.length || 0,
        });

        // Mark related notification as read
        const relatedNotification = get().notifications.find(
          (n) => n.orderId === deliveryId
        );

        set((state) => ({
          deliveries: [...state.deliveries, verifiedDelivery],
          pendingVerifications: state.pendingVerifications.filter(
            (v) => v.id !== deliveryId
          ),
          notifications: relatedNotification
            ? state.notifications.map((n) =>
                n.id === relatedNotification.id ? { ...n, read: true } : n
              )
            : state.notifications,
          orders: state.orders.map((o) =>
            o.id === deliveryId ? { ...o, status } : o
          ),
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        }));

        console.log(
          "🎉 Store - Verification complete. Total deliveries:",
          get().deliveries.length
        );
        const lastDelivery = get().deliveries[get().deliveries.length - 1];
        console.log("📸 Store - Last delivery proof check:", {
          id: lastDelivery?.id,
          hasProof: !!lastDelivery?.proofOfDelivery,
          proofLength: lastDelivery?.proofOfDelivery?.length || 0,
        });
        
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      // User management
      addUser: (user) => {
        set((state) => ({
          users: [...state.users, user],
        }));
        
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      updateUser: (username, updates) => {
        set((state) => ({
          users: state.users.map((user) =>
            user.username === username ? { ...user, ...updates } : user
          ),
        }));
        
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      deleteUser: (username) => {
        set((state) => ({
          users: state.users.filter((user) => user.username !== username),
        }));
        
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      // Set users (for AdminDashboard compatibility)
      // Supports both direct value and functional update (like React useState)
      setUsers: (usersOrUpdater) => {
        if (typeof usersOrUpdater === 'function') {
          set((state) => ({ users: usersOrUpdater(state.users) }));
        } else {
          set({ users: usersOrUpdater });
        }
        
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      // Setters for deliveries and orders
      setDeliveries: (deliveries) => {
        set({ deliveries });
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },
      setOrders: (orders) => {
        set({ orders });
        // Sync to Supabase in the background
        setTimeout(() => {
          get().syncToSupabase();
        }, 100);
      },

      // Notification actions
      markNotificationAsRead: (notificationId) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n
          ),
        })),

      clearNotifications: () =>
        set((state) => ({
          notifications: [],
        })),

      // Get notifications for current user
      getNotificationsForUser: (user) => {
        if (!user) return [];
        const nameMatches = (name1, name2) => {
          if (!name1 || !name2) return false;
          return name1.trim().toLowerCase() === name2.trim().toLowerCase();
        };
        return get().notifications.filter((n) => {
          if (n.recipientRole === 'staff' && user.role?.toLowerCase() === 'staff') return true;
          // Match by username if available (more reliable), fallback to name matching
          if (n.recipientRole === 'driver' && user.role?.toLowerCase() === 'driver') {
            if (n.recipientUsername && user.username) {
              return n.recipientUsername === user.username;
            }
            return nameMatches(n.recipientName, user.fullName);
          }
          if (n.recipientRole === 'helper' && user.role?.toLowerCase() === 'helper') {
            if (n.recipientUsername && user.username) {
              return n.recipientUsername === user.username;
            }
            return nameMatches(n.recipientName, user.fullName);
          }
          return false;
        });
      },

      // Reset store (for testing)
      resetStore: () =>
        set({
          orders: [],
          deliveries: [],
          pendingVerifications: [],
          notifications: [],
          currentUser: null,
        }),

      // Enhanced notification actions
      addNotification: (notification) =>
        set((state) => ({
          notifications: [...state.notifications, {
            id: `NOTIF-${Date.now()}`,
            createdAt: new Date().toISOString(),
            read: false,
            ...notification,
          }],
        })),

      // Get unread count for user
      getUnreadNotificationCount: (user) => {
        if (!user) return 0;
        return get().getNotificationsForUser(user).filter(n => !n.read).length;
      },

      // Auto-refresh trigger (for real-time updates)
      lastUpdate: new Date().toISOString(),
      triggerUpdate: () => set({ lastUpdate: new Date().toISOString() }),
    }),
    {
      name: "deltruck-storage",
      partialize: (state) => ({
        orders: state.orders,
        deliveries: state.deliveries,
        pendingVerifications: state.pendingVerifications,
        notifications: state.notifications,
        users: state.users, // Include users to persist admin-created accounts and credentials
        contactInfo: state.contactInfo, // Persist contact information
        isDevMode: state.isDevMode,
        // Exclude currentUser from persistence to ensure logout on refresh
      }),
    }
  )
);

export default useStore;
