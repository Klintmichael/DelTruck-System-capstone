import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, User, Edit, FileText, Settings, Truck, LogOut, ArrowLeft, Plus, Phone, MapPin, FileText as NotesIcon, CheckCircle, Trash2 } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import useStore from '../store/useStore';

const CreateOrders = ({ onBack, showLayout = true, orders: propOrders, setOrders: propSetOrders, onOrderCreated }) => {
  // Use Zustand store for orders management
  const { orders: storeOrders, createOrder, deleteOrder, triggerUpdate, users } = useStore();
  const navigate = useNavigate();

  // Use store orders if available, fallback to props or local
  const orders = storeOrders.length > 0 ? storeOrders : (propOrders !== undefined ? propOrders : []);
  const setOrders = propSetOrders !== undefined ? propSetOrders : (() => {});

  const [showForm, setShowForm] = useState(false);
  const [currentOrder, setCurrentOrder] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    productName: 'Papaya',
    quantity: '',
    deliveryNotes: '',
    time: '',
    date: '',
    driverName: '', // Display name (text input)
    helperName: '', // Display name (text input)
    assignedDriverUsername: '', // User account assignment (dropdown)
    assignedHelperUsername: '', // User account assignment (dropdown)
    id: null
  });
  const [qrUrl, setQrUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [createdOrder, setCreatedOrder] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);



  useEffect(() => {
    if (showForm && currentOrder.id) {
      try {
        setQrUrl(`${window.location.origin}/?page=delivery-received&data=${encodeURIComponent(JSON.stringify(currentOrder))}`);
      } catch (error) {
        console.error('Error generating QR URL:', error);
        setQrUrl('');
      }
    } else {
      setQrUrl('');
    }
  }, [currentOrder, showForm]);

  const getCurrentTime = () => {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    return `${hours}:${minutesStr} ${ampm}`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentOrder(prev => ({ ...prev, [name]: value }));
  };

  const handleAddClick = () => {
    const id = Date.now();
    setShowForm(true);
    setCurrentOrder({
      id,
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      productName: 'Papaya',
      quantity: '',
      deliveryNotes: '',
      time: getCurrentTime(),
      date: new Date().toISOString().split('T')[0],
      driverName: '',
      helperName: '',
      assignedDriverUsername: '',
      assignedHelperUsername: ''
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};
    if (!currentOrder.customerName.trim()) newErrors.customerName = 'Customer name is required';
    if (!currentOrder.customerPhone.trim()) newErrors.customerPhone = 'Phone number is required';
    if (!currentOrder.customerAddress.trim()) newErrors.customerAddress = 'Address is required';
    if (!currentOrder.productName.trim()) newErrors.productName = 'Product name is required';
    if (!currentOrder.quantity.trim()) newErrors.quantity = 'Quantity is required';
    if (isNaN(currentOrder.quantity) || parseInt(currentOrder.quantity) <= 0) {
      newErrors.quantity = 'Quantity must be a positive number';
    }
    if (!currentOrder.driverName.trim()) newErrors.driverName = 'Driver name is required';
    if (!currentOrder.helperName.trim()) newErrors.helperName = 'Helper name is required';
    return newErrors;
  };

  const printReceipt = async (order) => {
    try {
      console.log('Generating receipt for order:', order.id);
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, 150] 
      });

      // Set font
      doc.setFont('courier', 'normal');
      doc.setFontSize(10);

      let yPosition = 10;

      // Get contact info from store
      const { contactInfo } = useStore.getState();
      
      // Header
      doc.setFontSize(12);
      doc.text('SHIRLEY TRUCKING', 40, yPosition, { align: 'center' });
      yPosition += 5;
      doc.setFontSize(8);
      doc.text('Professional Delivery Services', 40, yPosition, { align: 'center' });
      yPosition += 4;
      
      // Contact Information from store
      if (contactInfo && contactInfo.phone) {
        doc.text(`Phone: ${contactInfo.phone}`, 40, yPosition, { align: 'center' });
        yPosition += 4;
      }
      if (contactInfo && contactInfo.email) {
        doc.text(`Email: ${contactInfo.email}`, 40, yPosition, { align: 'center' });
        yPosition += 4;
      }
      if (contactInfo && contactInfo.website) {
        doc.setFontSize(7);
        doc.text(contactInfo.website, 40, yPosition, { align: 'center' });
        yPosition += 4;
        doc.setFontSize(8);
      }
      if (contactInfo && contactInfo.address) {
        doc.setFontSize(7);
        doc.text(contactInfo.address, 40, yPosition, { align: 'center' });
        yPosition += 4;
        doc.setFontSize(8);
      }
      yPosition += 4;

      // Title
      doc.setFontSize(10);
      doc.text('DELIVERY RECEIPT', 40, yPosition, { align: 'center' });
      yPosition += 8;

      // Receipt details
      doc.setFontSize(8);
      doc.text(`Receipt #: ${order.id}`, 5, yPosition);
      yPosition += 4;
      doc.text(`Date: ${order.date}`, 5, yPosition);
      yPosition += 4;
      doc.text(`Time: ${order.time}`, 5, yPosition);
      yPosition += 6;

      // Customer details
      doc.text(`Customer: ${order.customerName}`, 5, yPosition);
      yPosition += 4;
      doc.text(`Phone: ${order.customerPhone}`, 5, yPosition);
      yPosition += 4;
      doc.text(`Address: ${order.customerAddress}`, 5, yPosition);
      yPosition += 6;

      // Product details
      doc.text(`Product: ${order.productName}`, 5, yPosition);
      yPosition += 4;
      doc.text(`Quantity: ${order.quantity} Pieces`, 5, yPosition);
      yPosition += 4;
      doc.text(`Driver: ${order.driverName}`, 5, yPosition);
      yPosition += 4;
      doc.text(`Helper: ${order.helperName}`, 5, yPosition);
      yPosition += 6;

      // Notes if present
      if (order.deliveryNotes) {
        doc.text(`Notes: ${order.deliveryNotes}`, 5, yPosition);
        yPosition += 6;
      }

      // Generate QR Code using order ID (simpler for scanning)
      const qrCodeData = order.id; // Use order ID for easier scanning
      const qrCodeSize = 40; // Size in mm for thermal receipt

      try {
        // Generate QR code as data URL
        const qrCodeDataURL = await QRCode.toDataURL(qrCodeData, {
          width: 256,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });

        // QR code to PDF
        doc.addImage(qrCodeDataURL, 'PNG', 20, yPosition, qrCodeSize, qrCodeSize);
        yPosition += qrCodeSize + 5;

        // QR code instruction text
        doc.setFontSize(6);
        doc.text('Scan QR code with Helper app', 40, yPosition, { align: 'center' });
        yPosition += 3;
        doc.text('or enter Order ID manually', 40, yPosition, { align: 'center' });
        yPosition += 4;
      } catch (qrError) {
        console.error('Error generating QR code:', qrError);
        // Continue without QR code if generation fails
        yPosition += 5;
      }

      // Footer
      doc.setFontSize(6);
      doc.text('Thank you for choosing Shirley Trucking!', 40, yPosition, { align: 'center' });
      yPosition += 3;
      doc.text('Quality delivery services you can trust.', 40, yPosition, { align: 'center' });

      // Automatically print to thermal printer
      try {
        // Open print dialog for thermal printer
        const pdfBlob = doc.output('blob');
        const pdfUrl = URL.createObjectURL(pdfBlob);
        const printWindow = window.open(pdfUrl, '_blank');
        
        if (printWindow) {
          printWindow.onload = () => {
            setTimeout(() => {
              printWindow.print();
              // Close after printing (optional, user can cancel)
              setTimeout(() => {
                printWindow.close();
                URL.revokeObjectURL(pdfUrl);
              }, 1000);
            }, 500);
          };
        } else {
          // Fallback: Download if popup blocked
          doc.save(`receipt-${order.id}.pdf`);
          alert('Receipt ready! Please print the downloaded PDF to your thermal printer.');
        }
        console.log('Receipt sent to printer');
      } catch (printError) {
        console.error('Error printing receipt:', printError);
        // Fallback: Download PDF
        doc.save(`receipt-${order.id}.pdf`);
        alert('Receipt generated! Please print the downloaded PDF to your thermal printer.');
      }
    } catch (error) {
      console.error('Error generating receipt:', error);
      // Fallback to simple alert
      alert('Receipt generated successfully! Check your downloads.');
    }
  };

  const handleDeleteOrder = (orderId, customerName) => {
    if (window.confirm(`Are you sure you want to delete the order for ${customerName}? This action cannot be undone.`)) {
      deleteOrder(orderId);
      triggerUpdate();
      alert('Order deleted successfully!');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    console.log('Form submission started');

    try {
      setSubmitError(null);
      setSuccessMessage(null);
      const validationErrors = validateForm();
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        console.log('Validation errors:', validationErrors);
        return;
      }

      // Store both the full URL and order ID in qrCode for compatibility
      const orderToAdd = { 
        ...currentOrder, 
        qrCode: qrUrl, // Full URL for customer scanning
        qrCodeId: currentOrder.id // Order ID for helper scanning
      };
      if (currentOrder.productName === 'Other' && currentOrder.productNameOther) {
        orderToAdd.productName = currentOrder.productNameOther;
      }

      console.log('Adding order to Zustand store:', orderToAdd);

      // Use Zustand store's createOrder action (this already triggers lastUpdate)
      createOrder(orderToAdd);

      // Additional trigger to ensure all dashboards update immediately
      // The createOrder function already sets lastUpdate, but we trigger again to be sure
      setTimeout(() => {
        triggerUpdate();
        console.log('Order created and update triggered. Store should now have the new order.');
      }, 100);

      // Automatically print the receipt
      printReceipt(orderToAdd);

      // Show success message
      setSuccessMessage('Order created successfully!');

      // Reset form
      setCurrentOrder({
        customerName: '',
        customerPhone: '',
        customerAddress: '',
        productName: 'Papaya',
        quantity: '',
        deliveryNotes: '',
        time: getCurrentTime(),
        date: new Date().toISOString().split('T')[0],
        driverName: '',
        helperName: '',
        assignedDriverUsername: '',
        assignedHelperUsername: '',
        id: null
      });
      setShowForm(false);
      setErrors({});
      setCreatedOrder(null);

      // Navigate back to staff dashboard after a short delay to show success message
      setTimeout(() => {
        if (onOrderCreated) {
          console.log('Calling onOrderCreated callback');
          onOrderCreated();
        }
        if (onBack) {
          console.log('Calling onBack callback');
          onBack();
        } else {
          // Fallback navigation to staff dashboard
          navigate('/staff-dashboard');
        }
        setSuccessMessage(null);
      }, 2000);

      console.log('Order created successfully');
    } catch (error) {
      console.error('Error during form submission:', error);
      setSubmitError('An error occurred while creating the order. Please try again.');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setQrUrl('');
  };

  const handlePrintReceipt = () => {
    if (createdOrder) {
      try {
        printReceipt(createdOrder);
        // Navigate back to dashboard after printing
        if (onOrderCreated) {
          onOrderCreated();
        }
        if (onBack) {
          onBack();
        }
      } catch (error) {
        console.error('Error printing receipt:', error);
        alert('Error printing receipt. Please try again.');
      }
    }
  };

  const handleBackToForm = () => {
    setShowForm(true);
    setCreatedOrder(null);
  };

  const renderOrdersTable = (includeDriverHelper = false, quantityUnit = 'Pieces') => (
    <section className="bg-white p-8 rounded-lg shadow-xl border border-amber-200">
      <h2 className="text-3xl font-extrabold text-amber-900 mb-6 tracking-wide">
        Orders List
      </h2>
      <div className="overflow-auto rounded-lg border border-amber-300 shadow-inner">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gradient-to-r from-amber-600 to-orange-600 text-white">
              <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                Customer Name
              </th>
              <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                Phone
              </th>
              <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                Address
              </th>
              <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                Product Name
              </th>
              <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                Quantity ({quantityUnit})
              </th>
              {includeDriverHelper && (
                <>
                  <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Driver
                  </th>
                  <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Helper
                  </th>
                </>
              )}
              <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                Time
              </th>
              <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                Date
              </th>
              <th className="px-8 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-200">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={includeDriverHelper ? "10" : "8"}
                  className="text-center py-12 text-amber-600 text-lg font-semibold"
                >
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order, index) => (
                <tr
                  key={order.id}
                  className={`${
                    index % 2 === 0
                      ? "bg-amber-50"
                      : "bg-white"
                  } hover:bg-amber-100 transition-colors`}
                >
                  <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                    {order.customerName}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                    {order.customerPhone || 'N/A'}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                    {order.customerAddress || 'N/A'}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                    {order.productName}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                    {order.quantity}
                  </td>
                  {includeDriverHelper && (
                    <>
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                        {order.driverName || 'N/A'}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                        {order.helperName || 'N/A'}
                      </td>
                    </>
                  )}
                  <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                    {order.time}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                    {order.date}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-sm text-amber-900">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteOrder(order.id, order.customerName);
                      }}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1"
                      title="Delete Order"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end mt-8">
        <button
          onClick={handleAddClick}
          className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white px-8 py-4 rounded-lg transition-all duration-300 font-bold shadow-lg hover:shadow-2xl"
        >
          {showLayout ? 'Create Order' : 'Add Order'}
        </button>
      </div>
    </section>
  );

  const renderReceiptView = () => {
    if (!createdOrder) {
      return (
        <section className="bg-white p-8 rounded-lg shadow-xl border border-amber-200 text-amber-900 max-w-2xl mx-auto">
          <div className="text-center text-amber-700">
            <p>Loading receipt...</p>
          </div>
        </section>
      );
    }

    return (
      <section className="bg-white p-8 rounded-lg shadow-xl border border-amber-200 text-amber-900 max-w-2xl mx-auto">
        <h2 className="text-3xl font-extrabold mb-6 tracking-wide text-center">
          Order Created Successfully!
        </h2>

        <div className="bg-gray-50 p-6 rounded-lg border border-amber-200 mb-6">
          <div className="text-center mb-4">
            <div className="text-2xl font-bold text-amber-900 mb-2">Receipt Preview</div>
            <div className="text-sm text-amber-700">Order #{createdOrder.id}</div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">Customer:</span>
              <span>{createdOrder.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Phone:</span>
              <span>{createdOrder.customerPhone}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Address:</span>
              <span>{createdOrder.customerAddress}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Product:</span>
              <span>{createdOrder.productName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Quantity:</span>
              <span>{createdOrder.quantity} Pieces</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Driver:</span>
              <span>{createdOrder.driverName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Helper:</span>
              <span>{createdOrder.helperName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Date:</span>
              <span>{createdOrder.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Time:</span>
              <span>{createdOrder.time}</span>
            </div>
            {createdOrder.deliveryNotes && (
              <div className="flex justify-between">
                <span className="font-medium">Notes:</span>
                <span>{createdOrder.deliveryNotes}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-center space-x-4">
          <button
            onClick={handleBackToForm}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors font-semibold shadow-md hover:shadow-lg"
          >
            Edit Order
          </button>
          <button
            onClick={handlePrintReceipt}
            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white px-8 py-3 rounded-lg transition-all duration-300 font-semibold shadow-lg hover:shadow-2xl flex items-center space-x-2"
          >
            <FileText size={20} />
            <span>Print Receipt</span>
          </button>
        </div>
      </section>
    );
  };

  const renderOrderForm = (includeDriverHelper = false, quantityUnit = 'Pieces') => (
    <section className="bg-white p-8 rounded-lg shadow-xl border border-amber-200 text-amber-900 max-w-2xl mx-auto">
      <h2 className="text-3xl font-extrabold mb-6 tracking-wide">
        Create Order
      </h2>
      <form onSubmit={handleFormSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-amber-800 mb-2 font-medium flex items-center">
              <User size={16} className="mr-2" />
              Customer Name
            </label>
            <input
              type="text"
              name="customerName"
              value={currentOrder.customerName}
              onChange={handleInputChange}
              placeholder="Enter customer name"
              className={`w-full px-4 py-3 rounded-lg border ${errors.customerName ? 'border-red-500' : 'border-amber-300'} bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all`}
              required
            />
            {errors.customerName && <p className="text-red-600 text-sm mt-1">{errors.customerName}</p>}
          </div>
          <div>
            <label className="block text-amber-800 mb-2 font-medium flex items-center">
              <Phone size={16} className="mr-2" />
              Phone Number
            </label>
            <input
              type="tel"
              name="customerPhone"
              value={currentOrder.customerPhone}
              onChange={handleInputChange}
              placeholder="Enter phone number"
              className={`w-full px-4 py-3 rounded-lg border ${errors.customerPhone ? 'border-red-500' : 'border-amber-300'} bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all`}
              required
            />
            {errors.customerPhone && <p className="text-red-600 text-sm mt-1">{errors.customerPhone}</p>}
          </div>
        </div>
        <div>
          <label className="block text-amber-800 mb-2 font-medium flex items-center">
            <MapPin size={16} className="mr-2" />
            Delivery Address
          </label>
          <input
            type="text"
            name="customerAddress"
            value={currentOrder.customerAddress}
            onChange={handleInputChange}
            placeholder="Enter delivery address"
            className={`w-full px-4 py-3 rounded-lg border ${errors.customerAddress ? 'border-red-500' : 'border-amber-300'} bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all`}
            required
          />
          {errors.customerAddress && <p className="text-red-600 text-sm mt-1">{errors.customerAddress}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-amber-800 mb-2 font-medium">Product</label>
            <select
              name="productName"
              value={currentOrder.productName}
              onChange={handleInputChange}
              className={`w-full px-4 py-3 rounded-lg border ${errors.productName ? 'border-red-500' : 'border-amber-300'} bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all`}
              required
            >
              <option value="Papaya">Papaya</option>
              <option value="Pineapple">Pineapple</option>
              <option value="Other">Other</option>
            </select>
            {errors.productName && <p className="text-red-600 text-sm mt-1">{errors.productName}</p>}
          </div>
          <div>
            <label className="block text-amber-800 mb-2 font-medium">Quantity ({quantityUnit})</label>
            <input
              type="number"
              step={quantityUnit === 'Kilo' ? "0.1" : "1"}
              min={quantityUnit === 'Kilo' ? "0.1" : "1"}
              name="quantity"
              value={currentOrder.quantity}
              onChange={handleInputChange}
              placeholder={`Enter quantity in ${quantityUnit.toLowerCase()}`}
              className={`w-full px-4 py-3 rounded-lg border ${errors.quantity ? 'border-red-500' : 'border-amber-300'} bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all`}
              required
            />
            {errors.quantity && <p className="text-red-600 text-sm mt-1">{errors.quantity}</p>}
          </div>
        </div>
        {currentOrder.productName === "Other" && (
          <div>
            <label className="block text-amber-800 mb-2 font-medium">Specify Product</label>
            <input
              type="text"
              name="productNameOther"
              value={currentOrder.productNameOther || ""}
              onChange={handleInputChange}
              placeholder="Enter product name"
              className="w-full px-4 py-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              required
            />
          </div>
        )}
        {includeDriverHelper && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-amber-800 mb-2 font-medium">Driver Name</label>
              <input
                type="text"
                name="driverName"
                value={currentOrder.driverName}
                onChange={handleInputChange}
                placeholder="Enter driver name for receipt"
                className={`w-full px-4 py-3 rounded-lg border ${errors.driverName ? 'border-red-500' : 'border-amber-300'} bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all`}
                required
              />
              {errors.driverName && <p className="text-red-600 text-sm mt-1">{errors.driverName}</p>}
              <p className="text-xs text-amber-600 mt-1">
                📝 Driver name will appear on the receipt (for record-keeping only)
              </p>
            </div>
            <div>
              <label className="block text-amber-800 mb-2 font-medium">Helper Name</label>
              <input
                type="text"
                name="helperName"
                value={currentOrder.helperName}
                onChange={handleInputChange}
                placeholder="Enter helper name for receipt"
                className={`w-full px-4 py-3 rounded-lg border ${errors.helperName ? 'border-red-500' : 'border-amber-300'} bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all`}
                required
              />
              {errors.helperName && <p className="text-red-600 text-sm mt-1">{errors.helperName}</p>}
              <p className="text-xs text-amber-600 mt-1">
                📝 Helper name will appear on the receipt (for record-keeping only)
              </p>
            </div>
          </div>
        )}
        <div>
          <label className="block text-amber-800 mb-2 font-medium flex items-center">
            <NotesIcon size={16} className="mr-2" />
            Delivery Notes (Optional)
          </label>
          <textarea
            name="deliveryNotes"
            value={currentOrder.deliveryNotes}
            onChange={handleInputChange}
            placeholder="Any special delivery instructions..."
            rows="3"
            className="w-full px-4 py-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-amber-800 mb-2 font-medium">Time</label>
            <input
              type="time"
              name="time"
              value={currentOrder.time}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-gray-600 cursor-not-allowed"
              readOnly
            />
          </div>
          <div>
            <label className="block text-amber-800 mb-2 font-medium">Date</label>
            <input
              type="date"
              name="date"
              value={currentOrder.date}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-gray-600 cursor-not-allowed"
              readOnly
            />
          </div>
        </div>
        <div className="flex justify-center my-6">
          <div className="bg-white p-4 rounded-lg border-2 border-amber-300">
            {qrUrl ? (
              <QRCodeCanvas
                value={qrUrl}
                size={140}
                bgColor="#fff"
                fgColor="#000"
              />
            ) : (
              <div className="w-[140px] h-[140px] flex items-center justify-center text-gray-500">
                QR Code Loading...
              </div>
            )}
          </div>
        </div>
        {submitError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-600 text-sm">{submitError}</p>
          </div>
        )}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4 flex items-center space-x-2">
            <CheckCircle size={20} className="text-green-600" />
            <p className="text-green-600 text-sm font-medium">{successMessage}</p>
          </div>
        )}
        <div className="flex justify-between space-x-6">
          <button
            type="button"
            onClick={handleCancel}
            className="bg-gray-500 hover:bg-gray-600 text-white px-8 py-3 rounded-lg transition-colors font-semibold shadow-md hover:shadow-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white px-8 py-3 rounded-lg transition-all duration-300 font-semibold shadow-lg hover:shadow-2xl"
          >
            Create Order
          </button>
        </div>
      </form>
    </section>
  );

  const renderOrderSummary = () => (
    <section className="bg-white p-8 rounded-lg shadow-xl border border-amber-200 mt-8">
      <h3 className="text-2xl font-extrabold text-amber-900 mb-6 tracking-wide">
        Order Summary
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-6 rounded-lg text-center shadow-inner border border-amber-200">
          <div className="text-4xl font-extrabold text-amber-800">
            {orders.length}
          </div>
          <div className="text-amber-700 text-lg">
            Total Orders
          </div>
        </div>
        <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-6 rounded-lg text-center shadow-inner border border-amber-200">
          <div className="text-4xl font-extrabold text-amber-800">
            {
              orders.filter((o) => o.productName === "Papaya")
                .length
            }
          </div>
          <div className="text-amber-700 text-lg">
            Papaya Orders
          </div>
        </div>
        <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-6 rounded-lg text-center shadow-inner border border-amber-200">
          <div className="text-4xl font-extrabold text-amber-800">
            {
              orders.filter((o) => o.productName === "Pineapple")
                .length
            }
          </div>
          <div className="text-amber-700 text-lg">
            Pineapple Orders
          </div>
        </div>
      </div>
    </section>
  );

  if (showLayout) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 text-amber-900">
        <nav className="bg-gradient-to-r from-amber-600 to-orange-600 text-white flex items-center justify-between px-6 py-3 shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="text-white font-bold text-xl flex items-center space-x-2">
              <span>Deltruck</span>
            </div>
          </div>
          <div className="text-lg font-semibold">Create Orders</div>
          <button
            onClick={onBack}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={24} />
          </button>
        </nav>

        <main className="p-6">
          {!showForm && !createdOrder ? (
            <>
              {renderOrdersTable(true, 'Pieces')}
              {renderOrderSummary()}
            </>
          ) : createdOrder ? (
            renderReceiptView()
          ) : (
            renderOrderForm(true, 'Pieces')
          )}
        </main>
      </div>
    );
  } else {
    return (
      <div className="space-y-8">
        <button
          onClick={onBack}
          className="mb-6 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white px-8 py-3 rounded-lg transition-all duration-300 font-semibold shadow-lg hover:shadow-2xl"
        >
          Back to Dashboard
        </button>
        {!showForm && !createdOrder ? (
          <>
            {renderOrdersTable(false, 'Kilo')}
            {renderOrderSummary()}
          </>
        ) : createdOrder ? (
          renderReceiptView()
        ) : (
          renderOrderForm(true, 'Kilo')
        )}
      </div>
    );
  }
};

export default CreateOrders;
