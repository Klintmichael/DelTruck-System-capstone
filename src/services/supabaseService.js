import { supabase } from '../lib/supabase';
import bcrypt from 'bcryptjs';

// Helper to convert database row to app format
const mapUserFromDB = (row) => ({
  username: row.username,
  password: row.password,
  email: row.email,
  fullName: row.full_name,
  role: row.role,
  gender: row.gender,
  birthday: row.birthday,
  phone: row.phone,
  address: row.address,
  religion: row.religion,
  maritalStatus: row.marital_status,
  nationality: row.nationality,
  education: row.education,
  experience: row.experience,
  bio: row.bio,
  picture: row.picture,
  driverLicenseFront: row.driver_license_front,
  driverLicenseBack: row.driver_license_back,
  status: row.status,
  createdAt: row.created_at,
});

// Helper to convert app format to database row
const mapUserToDB = (user) => ({
  username: user.username,
  password: user.password,
  email: user.email,
  full_name: user.fullName,
  role: user.role,
  gender: user.gender,
  birthday: user.birthday,
  phone: user.phone,
  address: user.address,
  religion: user.religion,
  marital_status: user.maritalStatus,
  nationality: user.nationality,
  education: user.education,
  experience: user.experience,
  bio: user.bio,
  picture: user.picture,
  driver_license_front: user.driverLicenseFront,
  driver_license_back: user.driverLicenseBack,
  status: user.status || 'active',
});

const mapOrderFromDB = (row) => ({
  id: row.id,
  customerName: row.customer_name,
  customerPhone: row.customer_phone,
  customerAddress: row.customer_address,
  productName: row.product_name,
  quantity: row.quantity,
  driverName: row.driver_name,
  helperName: row.helper_name,
  status: row.status,
  qrCode: row.qr_code,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapOrderToDB = (order) => ({
  id: order.id,
  customer_name: order.customerName,
  customer_phone: order.customerPhone,
  customer_address: order.customerAddress,
  product_name: order.productName,
  quantity: order.quantity,
  driver_name: order.driverName,
  helper_name: order.helperName,
  status: order.status,
  qr_code: order.qrCode,
});

const mapDeliveryFromDB = (row) => ({
  id: row.id,
  orderId: row.order_id,
  customerName: row.customer_name,
  customerPhone: row.customer_phone,
  customerAddress: row.customer_address,
  productName: row.product_name,
  quantity: row.quantity,
  driverName: row.driver_name,
  helperName: row.helper_name,
  proofOfDelivery: row.proof_of_delivery,
  submittedBy: row.submitted_by,
  submittedAt: row.submitted_at,
  verifiedAt: row.verified_at,
  verificationNotes: row.verification_notes,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapDeliveryToDB = (delivery) => ({
  id: delivery.id,
  order_id: delivery.orderId,
  customer_name: delivery.customerName,
  customer_phone: delivery.customerPhone,
  customer_address: delivery.customerAddress,
  product_name: delivery.productName,
  quantity: delivery.quantity,
  driver_name: delivery.driverName,
  helper_name: delivery.helperName,
  proof_of_delivery: delivery.proofOfDelivery,
  submitted_by: delivery.submittedBy,
  submitted_at: delivery.submittedAt,
  verified_at: delivery.verifiedAt,
  verification_notes: delivery.verificationNotes,
  status: delivery.status,
});

const mapPendingVerificationFromDB = (row) => ({
  id: row.id,
  orderId: row.order_id,
  customerName: row.customer_name,
  customerPhone: row.customer_phone,
  customerAddress: row.customer_address,
  productName: row.product_name,
  quantity: row.quantity,
  driverName: row.driver_name,
  helperName: row.helper_name,
  proofOfDelivery: row.proof_of_delivery,
  submittedBy: row.submitted_by,
  submittedAt: row.submitted_at,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapPendingVerificationToDB = (verification) => ({
  id: verification.id,
  order_id: verification.orderId,
  customer_name: verification.customerName,
  customer_phone: verification.customerPhone,
  customer_address: verification.customerAddress,
  product_name: verification.productName,
  quantity: verification.quantity,
  driver_name: verification.driverName,
  helper_name: verification.helperName,
  proof_of_delivery: verification.proofOfDelivery,
  submitted_by: verification.submittedBy,
  submitted_at: verification.submittedAt,
  status: verification.status,
});

const mapNotificationFromDB = (row) => ({
  id: row.id,
  type: row.type,
  message: row.message,
  orderId: row.order_id,
  recipientRole: row.recipient_role,
  recipientName: row.recipient_name,
  recipientUsername: row.recipient_username,
  read: row.read,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapNotificationToDB = (notification) => ({
  id: notification.id,
  type: notification.type,
  message: notification.message,
  order_id: notification.orderId,
  recipient_role: notification.recipientRole,
  recipient_name: notification.recipientName,
  recipient_username: notification.recipientUsername,
  read: notification.read || false,
});

// Users service
export const userService = {
  async getAll() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data.map(mapUserFromDB);
  },

  async getByUsername(username) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();
    
    if (error) throw error;
    return data ? mapUserFromDB(data) : null;
  },

  async create(user) {
    // Hash password if it's plain text (bcrypt hashes start with $2a$ or $2b$)
    let hashedPassword = user.password;
    if (user.password && !user.password.startsWith('$2a$') && !user.password.startsWith('$2b$') && !user.password.startsWith('$2y$')) {
      try {
        hashedPassword = await bcrypt.hash(user.password, 10);
      } catch (error) {
        console.error('Error hashing password:', error);
        // If hashing fails, use the password as-is (might already be hashed)
        hashedPassword = user.password;
      }
    }

    const userData = mapUserToDB(user);
    userData.password = hashedPassword;

    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();
    
    if (error) throw error;
    return mapUserFromDB(data);
  },

  async update(username, updates) {
    const dbUpdates = mapUserToDB(updates);
    
    // Hash password if it's being updated and is plain text
    if (dbUpdates.password && !dbUpdates.password.startsWith('$2a$') && !dbUpdates.password.startsWith('$2b$') && !dbUpdates.password.startsWith('$2y$')) {
      try {
        dbUpdates.password = await bcrypt.hash(dbUpdates.password, 10);
      } catch (error) {
        console.error('Error hashing password:', error);
        // If hashing fails, use the password as-is (might already be hashed)
      }
    }

    const { data, error } = await supabase
      .from('users')
      .update(dbUpdates)
      .eq('username', username)
      .select()
      .single();
    
    if (error) throw error;
    return mapUserFromDB(data);
  },

  async delete(username) {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('username', username);
    
    if (error) throw error;
  },
};

// Orders service
export const orderService = {
  async getAll() {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data.map(mapOrderFromDB);
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data ? mapOrderFromDB(data) : null;
  },

  async create(order) {
    const { data, error } = await supabase
      .from('orders')
      .insert([mapOrderToDB(order)])
      .select()
      .single();
    
    if (error) throw error;
    return mapOrderFromDB(data);
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('orders')
      .update(mapOrderToDB(updates))
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return mapOrderFromDB(data);
  },

  async delete(id) {
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },
};

// Deliveries service
export const deliveryService = {
  async getAll() {
    const { data, error } = await supabase
      .from('deliveries')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data.map(mapDeliveryFromDB);
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('deliveries')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data ? mapDeliveryFromDB(data) : null;
  },

  async create(delivery) {
    const { data, error } = await supabase
      .from('deliveries')
      .insert([mapDeliveryToDB(delivery)])
      .select()
      .single();
    
    if (error) throw error;
    return mapDeliveryFromDB(data);
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('deliveries')
      .update(mapDeliveryToDB(updates))
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return mapDeliveryFromDB(data);
  },
};

// Pending verifications service
export const pendingVerificationService = {
  async getAll() {
    const { data, error } = await supabase
      .from('pending_verifications')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data.map(mapPendingVerificationFromDB);
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('pending_verifications')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data ? mapPendingVerificationFromDB(data) : null;
  },

  async create(verification) {
    const { data, error } = await supabase
      .from('pending_verifications')
      .insert([mapPendingVerificationToDB(verification)])
      .select()
      .single();
    
    if (error) throw error;
    return mapPendingVerificationFromDB(data);
  },

  async delete(id) {
    const { error } = await supabase
      .from('pending_verifications')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },
};

// Notifications service
export const notificationService = {
  async getAll() {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data.map(mapNotificationFromDB);
  },

  async create(notification) {
    const { data, error } = await supabase
      .from('notifications')
      .insert([mapNotificationToDB(notification)])
      .select()
      .single();
    
    if (error) throw error;
    return mapNotificationFromDB(data);
  },

  async createMany(notifications) {
    const { data, error } = await supabase
      .from('notifications')
      .insert(notifications.map(mapNotificationToDB))
      .select();
    
    if (error) throw error;
    return data.map(mapNotificationFromDB);
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('notifications')
      .update(mapNotificationToDB(updates))
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return mapNotificationFromDB(data);
  },

  async markAsRead(id) {
    const { data, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return mapNotificationFromDB(data);
  },

  async delete(id) {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },
};

// Contact info service
export const contactInfoService = {
  async get() {
    const { data, error } = await supabase
      .from('contact_info')
      .select('*')
      .eq('id', 'main')
      .single();
    
    if (error) {
      // If no contact info exists, return default
      if (error.code === 'PGRST116') {
        return {
          phone: '',
          email: '',
          website: '',
          facebook: '',
          instagram: '',
          twitter: '',
          address: '',
        };
      }
      throw error;
    }
    
    return {
      phone: data.phone || '',
      email: data.email || '',
      website: data.website || '',
      facebook: data.facebook || '',
      instagram: data.instagram || '',
      twitter: data.twitter || '',
      address: data.address || '',
    };
  },

  async update(contactInfo) {
    const { data, error } = await supabase
      .from('contact_info')
      .upsert({
        id: 'main',
        phone: contactInfo.phone || '',
        email: contactInfo.email || '',
        website: contactInfo.website || '',
        facebook: contactInfo.facebook || '',
        instagram: contactInfo.instagram || '',
        twitter: contactInfo.twitter || '',
        address: contactInfo.address || '',
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return {
      phone: data.phone || '',
      email: data.email || '',
      website: data.website || '',
      facebook: data.facebook || '',
      instagram: data.instagram || '',
      twitter: data.twitter || '',
      address: data.address || '',
    };
  },
};

// Sync service - syncs all data from Supabase
export const syncService = {
  async syncAll() {
    try {
      const [users, orders, deliveries, pendingVerifications, notifications, contactInfo] = await Promise.all([
        userService.getAll().catch(() => []),
        orderService.getAll().catch(() => []),
        deliveryService.getAll().catch(() => []),
        pendingVerificationService.getAll().catch(() => []),
        notificationService.getAll().catch(() => []),
        contactInfoService.get().catch(() => ({
          phone: '',
          email: '',
          website: '',
          facebook: '',
          instagram: '',
          twitter: '',
          address: '',
        })),
      ]);

      return {
        users,
        orders,
        deliveries,
        pendingVerifications,
        notifications,
        contactInfo,
      };
    } catch (error) {
      console.error('Error syncing data:', error);
      throw error;
    }
  },
};

