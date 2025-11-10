import React, { useState, useEffect } from "react";
import Logo from "./Logo";
import {
  Home,
  User,
  Edit,
  Settings,
  Truck,
  LogOut,
  Bell,
  ChevronDown,
  ArrowLeft,
  Check,
  Activity,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Package,
  Users,
  BarChart3,
  RefreshCw,
  Plus,
  Eye,
  Filter,
  Calendar,
  Download,
  Search,
  Zap,
  Menu,
  Mail,
  Phone,
  Shield,
} from "lucide-react";
import CreateOrders from "./CreateOrders";
import VerificationPage from "./VerificationPage";
import DeliveryRecords from "./DeliveryRecords";
import useStore from "../store/useStore";
import PropTypes from "prop-types";

const StaffDashboard = ({
  onLogout,
  currentUser,
  serverName,
  deliveries,
  setDeliveries,
  orders,
  setOrders,
  notifications,
  setNotifications,
}) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [contactInfoSaved, setContactInfoSaved] = useState(false);
  
  const { 
    users, 
    orders: storeOrders, 
    deliveries: storeDeliveries, 
    pendingVerifications,
    markNotificationAsRead, 
    clearNotifications, 
    getNotificationsForUser, 
    getUnreadNotificationCount, 
    triggerUpdate, 
    lastUpdate,
    contactInfo,
    setContactInfo,
    currentUser: storeCurrentUser
  } = useStore();
  
  // Initialize localContactInfo with contactInfo from store, or default empty object
  const defaultContactInfo = {
    phone: '',
    email: '',
    website: '',
    facebook: '',
    instagram: '',
    twitter: '',
    address: ''
  };
  
  const [localContactInfo, setLocalContactInfo] = useState(() => {
    return contactInfo && Object.keys(contactInfo).length > 0 ? contactInfo : defaultContactInfo;
  });
  
  // Use store data directly for real-time updates, fallback to props if needed
  const activeOrders = storeOrders.length > 0 ? storeOrders : orders;
  const activeDeliveries = storeDeliveries.length > 0 ? storeDeliveries : deliveries;

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "create-orders", label: "Create Orders", icon: Plus },
    { id: "verification", label: "Verification", icon: CheckCircle },
    { id: "delivery-records", label: "Delivery Records", icon: Eye },
    { id: "contact-info", label: "Contact Info", icon: Phone },
  ];

  const handleBack = () => {
    window.history.back();
  };

  // Real-time clock update
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const refreshTimer = setInterval(() => {
      setLastRefresh(new Date());
      triggerUpdate(); // Trigger store update for real-time sync
      console.log("🔄 Auto-refreshing dashboard data...");
    }, 30000);
    return () => clearInterval(refreshTimer);
  }, []);

  // Real-time updates for notifications
  useEffect(() => {
    // Trigger update when component mounts to ensure latest data
    triggerUpdate();
  }, [triggerUpdate]);

  // Listen for store updates to recalculate stats
  useEffect(() => {
    console.log('StaffDashboard: Store updated, refreshing stats', {
      ordersCount: activeOrders.length,
      deliveriesCount: activeDeliveries.length,
      pendingVerificationsCount: pendingVerifications?.length || 0,
      lastUpdate
    });
  }, [lastUpdate, activeOrders, activeDeliveries, pendingVerifications]);

  // Calculate enhanced stats with real-time updates
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Total Orders - all orders in the system
  const totalOrders = activeOrders.length;
  
  // In Progress - orders that are created but not completed
  // This includes orders with status "pending" or "in_progress" (any order that hasn't been completed)
  const inProgressOrders = activeOrders.filter(o => 
    o && o.status && o.status !== "completed" && o.status !== "rejected"
  ).length;
  
  // Awaiting Verification - deliveries that need verification (submitted by helper but not yet verified)
  // These are deliveries with status 'pending' that are in the pendingVerifications array
  const awaitingVerification = pendingVerifications?.length || 0;
  
  // Completed Deliveries - deliveries with status "completed"
  const completedDeliveries = activeDeliveries.filter(d => d && d.status === "completed").length;

  // Calculate notification stats
  const notificationsList = notifications && Array.isArray(notifications) ? notifications : [];
  const unreadNotifications = notificationsList.filter(n => n && !n.read).length;
  const deliverySubmittedNotifications = notificationsList.filter(n => n && n.type === 'delivery_submitted' && !n.read);

  // Performance metrics
  const completionRate = totalOrders > 0 ? Math.round((completedDeliveries / totalOrders) * 100) : 0;
  
  // Completed Today - deliveries completed today (check verifiedAt date)
  const todayDeliveries = activeDeliveries.filter(d => {
    if (!d || d.status !== "completed") return false;
    const verifiedDate = d.verifiedAt ? new Date(d.verifiedAt) : null;
    if (!verifiedDate) return false;
    verifiedDate.setHours(0, 0, 0, 0);
    return verifiedDate.getTime() === today.getTime();
  }).length;

  // Recent activities (last 10)
  const recentActivities = [
    ...activeOrders.slice(-5).map(o => ({ type: 'order', data: o, time: o.createdAt || o.date })),
    ...activeDeliveries.slice(-5).map(d => ({ type: 'delivery', data: d, time: d.submittedAt || d.verifiedAt || d.completedAt }))
  ].sort((a, b) => {
    const timeA = a.time ? new Date(a.time).getTime() : 0;
    const timeB = b.time ? new Date(b.time).getTime() : 0;
    return timeB - timeA;
  }).slice(0, 10);

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8860B] rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">Welcome back, {storeCurrentUser?.fullName || currentUser || 'Staff'}!</h1>
            <p className="text-white/90">{currentTime.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</p>
            <p className="text-white/80 text-sm">{currentTime.toLocaleTimeString()}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center space-x-2 text-white/90 mb-2">
              <RefreshCw size={16} />
              <span className="text-sm">Last updated: {lastRefresh.toLocaleTimeString()}</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{completionRate}%</div>
                <div className="text-xs text-white/80">Completion Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{todayDeliveries}</div>
                <div className="text-xs text-white/80">Today</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button
          onClick={() => setActiveTab('create-orders')}
          className="bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-[#D4AF37] rounded-lg p-4 transition-all duration-200 group shadow-sm hover:shadow-md"
        >
          <div className="flex items-center space-x-3">
            <div className="bg-[#FFF9E6] group-hover:bg-[#FFEECC] p-3 rounded-lg">
              <Plus size={24} className="text-[#D4AF37]" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Create Order</h3>
              <p className="text-sm text-gray-600">New delivery request</p>
            </div>
          </div>
        </button>

                <button
                  onClick={() => setActiveTab('verification')}
                  className="bg-white hover:bg-blue-50 border-2 border-blue-200 hover:border-blue-300 rounded-lg p-4 transition-all duration-200 group shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 group-hover:bg-blue-200 p-3 rounded-lg">
                      <CheckCircle size={24} className="text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Verify Deliveries</h3>
                      <p className="text-sm text-gray-600">{awaitingVerification} pending</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('delivery-records')}
                  className="bg-white hover:bg-green-50 border-2 border-green-200 hover:border-green-300 rounded-lg p-4 transition-all duration-200 group shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-green-100 group-hover:bg-green-200 p-3 rounded-lg">
                      <Eye size={24} className="text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">View Records</h3>
                      <p className="text-sm text-gray-600">All transactions</p>
                    </div>
                  </div>
                </button>

                <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-sm">
                  <div className="flex items-center space-x-3">
                    <div className="bg-[#FFF9E6] p-3 rounded-lg">
                      <Activity size={24} className="text-[#D4AF37]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">System Status</h3>
                      <p className="text-sm text-green-600 flex items-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                        All systems operational
                      </p>
                    </div>
                  </div>
                </div>
              </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-[#D4AF37] hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Orders</p>
              <p className="text-3xl font-bold text-[#D4AF37] mt-1">{totalOrders}</p>
              <div className="flex items-center mt-2">
                <TrendingUp size={16} className="text-green-500 mr-1" />
                <span className="text-xs text-green-600">+12% from last week</span>
              </div>
            </div>
            <div className="bg-[#FFF9E6] p-3 rounded-lg">
              <Package size={32} className="text-[#D4AF37]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-orange-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">In Progress</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{inProgressOrders}</p>
              <div className="flex items-center mt-2">
                <Clock size={16} className="text-orange-500 mr-1" />
                <span className="text-xs text-orange-600">Requires attention</span>
              </div>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <Truck size={32} className="text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-green-500 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Completed Today</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{todayDeliveries}</p>
              <div className="flex items-center mt-2">
                <CheckCircle size={16} className="text-green-500 mr-1" />
                <span className="text-xs text-green-600">{completionRate}% success rate</span>
              </div>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle size={32} className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Awaiting Verification</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">{awaitingVerification}</p>
              {deliverySubmittedNotifications.length > 0 && (
                <div className="flex items-center mt-2">
                  <AlertCircle size={16} className="text-purple-500 mr-1" />
                  <span className="text-xs text-purple-600">
                    {deliverySubmittedNotifications.length} new submission{deliverySubmittedNotifications.length > 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <User size={32} className="text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity Feed */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Activity size={20} className="mr-2 text-[#D4AF37]" />
              Recent Activity
            </h3>
            <button className="text-[#D4AF37] hover:text-[#B8860B] text-sm font-medium">
              View All
            </button>
          </div>
          <div className="space-y-3">
            {recentActivities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Activity size={48} className="mx-auto mb-3 text-gray-300" />
                <p>No recent activity</p>
              </div>
            ) : (
              recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'order' ? 'bg-[#D4AF37]' : 'bg-green-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.type === 'order'
                        ? `New order created: ${activity.data.id}`
                        : `Delivery ${activity.data.status}: ${activity.data.id}`
                      }
                    </p>
                    <p className="text-xs text-gray-600">
                      {activity.data.customerName} • {new Date(activity.time).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Performance Overview */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <BarChart3 size={20} className="mr-2 text-[#D4AF37]" />
              Performance Overview
            </h3>
            <select className="text-sm border border-gray-300 rounded px-2 py-1 bg-white text-gray-900">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 3 months</option>
            </select>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Completion Rate</span>
                <span className="font-medium">{completionRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-[#D4AF37] to-[#B8860B] h-2 rounded-full transition-all duration-500"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">On-Time Delivery</span>
                <span className="font-medium">87%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full" style={{ width: '87%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Customer Satisfaction</span>
                <span className="font-medium">94%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full" style={{ width: '94%' }} />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-[#D4AF37]">{users.filter(u => u.role === 'driver').length}</p>
                <p className="text-xs text-gray-600">Active Drivers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{users.filter(u => u.role === 'helper').length}</p>
                <p className="text-xs text-gray-600">Active Helpers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{totalOrders}</p>
                <p className="text-xs text-gray-600">Total Orders</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Sync local contact info with store when contactInfo changes
  useEffect(() => {
    if (contactInfo && Object.keys(contactInfo).length > 0) {
      setLocalContactInfo(contactInfo);
    } else {
      setLocalContactInfo({
        phone: '',
        email: '',
        website: '',
        facebook: '',
        instagram: '',
        twitter: '',
        address: ''
      });
    }
  }, [contactInfo]);

  const renderContactInfo = () => {
    const handleSave = () => {
      setContactInfo(localContactInfo);
      setContactInfoSaved(true);
      setTimeout(() => setContactInfoSaved(false), 3000);
    };

    const handleChange = (field, value) => {
      setLocalContactInfo(prev => ({ ...prev, [field]: value }));
    };

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Phone className="mr-2 text-[#D4AF37]" size={24} />
            Contact Information Management
          </h2>
          <p className="text-gray-600 mb-6">
            Manage your company contact information. This information will appear on the homepage and in printed receipts.
          </p>

          <div className="space-y-4">
            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={localContactInfo.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="e.g., (555) 123-4567"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={localContactInfo.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="e.g., info@shirleystrucking.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
              />
            </div>

            {/* Website */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Website URL
              </label>
              <input
                type="url"
                value={localContactInfo.website}
                onChange={(e) => handleChange('website', e.target.value)}
                placeholder="e.g., https://www.shirleystrucking.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <input
                type="text"
                value={localContactInfo.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="e.g., 123 Main St, City, State, ZIP"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
              />
            </div>

            {/* Social Media */}
            <div className="border-t border-gray-200 pt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Media Links</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={localContactInfo.facebook}
                    onChange={(e) => handleChange('facebook', e.target.value)}
                    placeholder="e.g., https://www.facebook.com/shirleystrucking"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={localContactInfo.instagram}
                    onChange={(e) => handleChange('instagram', e.target.value)}
                    placeholder="e.g., https://www.instagram.com/shirleystrucking"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Twitter URL
                  </label>
                  <input
                    type="url"
                    value={localContactInfo.twitter}
                    onChange={(e) => handleChange('twitter', e.target.value)}
                    placeholder="e.g., https://www.twitter.com/shirleystrucking"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="mt-6 flex justify-end space-x-4">
            {contactInfoSaved && (
              <div className="flex items-center text-green-600">
                <CheckCircle size={20} className="mr-2" />
                <span>Contact information saved successfully!</span>
              </div>
            )}
            <button
              onClick={handleSave}
              className="bg-[#D4AF37] hover:bg-[#B8860B] text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-md hover:shadow-lg"
            >
              Save Contact Information
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return renderDashboard();
      case "create-orders":
        return (
          <CreateOrders
            orders={activeOrders}
            setOrders={setOrders}
            deliveries={activeDeliveries}
            setDeliveries={setDeliveries}
            onOrderCreated={() => {
              setActiveTab("dashboard");
              triggerUpdate();
            }}
            onBack={() => setActiveTab("dashboard")}
          />
        );
      case "verification":
        return (
          <VerificationPage />
        );
      case "delivery-records":
        return (
          <DeliveryRecords
            deliveries={activeDeliveries}
            orders={activeOrders}
          />
        );
      case "contact-info":
        return renderContactInfo();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <div className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Back Button */}
            <div className="flex items-center space-x-4">
              {activeTab !== "dashboard" && (
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <ArrowLeft size={20} />
                  <span className="font-medium">Back</span>
                </button>
              )}
              <Logo className="h-10 w-10" showText={true} />
            </div>

            {/* Right Side - Notifications and Profile */}
            <div className="flex items-center space-x-4">
              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-gray-600 hover:text-[#D4AF37] hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <Bell size={24} />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse shadow-lg">
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">Notifications</h3>
                        {notificationsList.length > 0 && (
                          <button
                            onClick={() => {
                              clearNotifications();
                              setShowNotifications(false);
                            }}
                            className="text-sm text-gray-600 hover:text-gray-900"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notificationsList.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          No notifications
                        </div>
                      ) : (
                        notificationsList.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                              !notification.read ? 'bg-blue-50' : ''
                            }`}
                            onClick={() => {
                              if (!notification.read) {
                                markNotificationAsRead(notification.id);
                              }
                              if (notification.type === 'delivery_submitted') {
                                setActiveTab('verification');
                                setShowNotifications(false);
                              }
                            }}
                          >
                            <div className="flex items-start space-x-3">
                              <div className={`w-2 h-2 rounded-full mt-2 ${
                                !notification.read ? 'bg-blue-500' : 'bg-gray-300'
                              }`} />
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900 text-sm">
                                  {notification.title}
                                </h4>
                                <p className="text-gray-600 text-sm mt-1">
                                  {notification.message}
                                </p>
                                <p className="text-gray-400 text-xs mt-1">
                                  {new Date(notification.timestamp).toLocaleString()}
                                </p>
                              </div>
                              {!notification.read && (
                                <Check size={16} className="text-blue-500 mt-1" />
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {storeCurrentUser?.picture ? (
                    <img 
                      src={storeCurrentUser.picture} 
                      alt={storeCurrentUser.fullName || currentUser} 
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {(storeCurrentUser?.fullName || currentUser)?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-gray-900 font-medium">{storeCurrentUser?.fullName || currentUser || 'Staff'}</span>
                  <ChevronDown size={16} className="text-gray-600" />
                </button>

                {/* Profile Dropdown */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center space-x-3">
                        {storeCurrentUser?.picture ? (
                          <img 
                            src={storeCurrentUser.picture} 
                            alt={storeCurrentUser.fullName || currentUser} 
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] rounded-full flex items-center justify-center text-white font-bold text-xl">
                            {(storeCurrentUser?.fullName || currentUser)?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg">{storeCurrentUser?.fullName || currentUser || 'Staff'}</h3>
                          <p className="text-sm text-gray-600">{storeCurrentUser?.role || 'Staff'} Administrator</p>
                          <div className="flex items-center mt-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                            <span className="text-xs text-green-600">Online</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Mail size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Email</p>
                            <p className="text-xs text-gray-600">{storeCurrentUser?.email || `${currentUser}@deltrack.com`}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Phone size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Phone</p>
                            <p className="text-xs text-gray-600">{storeCurrentUser?.phone || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Calendar size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Joined</p>
                            <p className="text-xs text-gray-600">
                              {storeCurrentUser?.createdAt 
                                ? new Date(storeCurrentUser.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                                : 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Shield size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Role</p>
                            <p className="text-xs text-gray-600">{storeCurrentUser?.role || 'Staff'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-2 border-t border-gray-200">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          onLogout();
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <LogOut size={18} />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>



      {/* Navigation Tabs - Only show when on dashboard */}
      {activeTab === "dashboard" && (
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-8">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === item.id
                      ? "border-[#D4AF37] text-[#D4AF37]"
                      : "border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300"
                  }`}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                  {item.id === "verification" && awaitingVerification > 0 && (
                    <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                      {awaitingVerification}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`${activeTab === "dashboard" ? 'p-6 lg:p-10' : 'p-0'} bg-gray-50 min-h-screen`}>
        <div className={activeTab === "dashboard" ? 'max-w-7xl mx-auto' : 'w-full'}>
          {/* Tab Content */}
          <div className="transition-all duration-300 ease-in-out">
            {activeTab === "dashboard" ? (
              renderContent()
            ) : (
              <div className="p-6 lg:p-10">
                {renderContent()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

StaffDashboard.propTypes = {
  onLogout: PropTypes.func.isRequired,
  currentUser: PropTypes.string,
  serverName: PropTypes.string,
  deliveries: PropTypes.array.isRequired,
  setDeliveries: PropTypes.func.isRequired,
  orders: PropTypes.array.isRequired,
  setOrders: PropTypes.func.isRequired,
  notifications: PropTypes.array.isRequired,
  setNotifications: PropTypes.func.isRequired,
};

export default StaffDashboard;
