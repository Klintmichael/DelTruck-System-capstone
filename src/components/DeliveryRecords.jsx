import React, { useState } from "react";
import { Search, Truck, Printer, Eye, X } from "lucide-react";

const DeliveryRecords = ({ deliveries }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [viewingImage, setViewingImage] = useState(null);

  // Debug: Log deliveries to check for proof
  React.useEffect(() => {
    console.log("📋 DeliveryRecords - Total deliveries:", deliveries.length);
    deliveries.forEach((d, i) => {
      console.log(`Delivery ${i}:`, {
        id: d.id,
        customerName: d.customerName,
        productName: d.productName,
        hasProof: !!d.proofOfDelivery,
        proofLength: d.proofOfDelivery?.length || 0,
      });
    });
  }, [deliveries]);

  const filteredDeliveries = deliveries.filter((delivery) => {
    const matchesSearch =
      searchTerm === "" ||
      (delivery.customerName || delivery.recipient || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (delivery.productName || delivery.type || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (delivery.deliveryPerson || delivery.driver || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || delivery.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const sortedDeliveries = [...filteredDeliveries].sort((a, b) => {
    let aValue, bValue;
    switch (sortBy) {
      case "date":
        aValue = new Date(a.deliveredAt || a.date);
        bValue = new Date(b.deliveredAt || b.date);
        break;
      case "customer":
        aValue = (a.customerName || a.recipient || "").toLowerCase();
        bValue = (b.customerName || b.recipient || "").toLowerCase();
        break;
      case "product":
        aValue = (a.productName || a.type || "").toLowerCase();
        bValue = (b.productName || b.type || "").toLowerCase();
        break;
      case "status":
        aValue = a.status;
        bValue = b.status;
        break;
      default:
        return 0;
    }
    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const getStatusLabel = (status) => {
    switch (status) {
      case "completed":
        return "Delivery Success";
      case "pending":
        return "On Transit";
      case "rejected":
        return "Delivery Failed";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 text-amber-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border border-amber-200">
          <h1 className="text-3xl font-bold text-amber-900 flex items-center space-x-3">
            <Truck size={32} className="text-amber-600" />
            <span>Delivery Records</span>
          </h1>
          <p className="text-amber-700 mt-2">
            View and manage all delivery records
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6 border border-amber-200">
          <h2 className="text-2xl font-bold text-amber-900 mb-4">Delivery Records</h2>
          <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex items-center space-x-2">
          <Search size={20} className="text-amber-700" />
          <input
            type="text"
            placeholder="Search deliveries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 bg-white text-amber-900 rounded border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 bg-white text-amber-900 rounded border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="all">All Status</option>
          <option value="pending">On Transit</option>
          <option value="completed">Delivery Success</option>
          <option value="rejected">Delivery Failed</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 bg-white text-amber-900 rounded border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="date">Sort by Date</option>
          <option value="customer">Sort by Customer</option>
          <option value="product">Sort by Product</option>
          <option value="status">Sort by Status</option>
        </select>
        <button
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          className="px-3 py-2 bg-white text-amber-900 rounded border border-amber-300 hover:bg-amber-50"
        >
          {sortOrder === "asc" ? "↑" : "↓"}
        </button>
      </div>
      <div className="overflow-auto max-h-[600px]">
        <table className="min-w-full divide-y divide-amber-200 bg-white rounded-lg shadow-lg border border-amber-300">
          <thead className="bg-gradient-to-r from-amber-600 to-orange-600 text-white">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Customer Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Phone
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Address
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Product Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Quantity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Delivery Person
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Proof
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-200">
            {sortedDeliveries.map((delivery, index) => {
              // Format date and time from verifiedAt
              const deliveredDate = delivery.verifiedAt
                ? new Date(delivery.verifiedAt)
                : null;
              const formattedDate = deliveredDate
                ? deliveredDate.toLocaleDateString("en-CA") // YYYY-MM-DD format
                : delivery.date || "N/A";
              const formattedTime = deliveredDate
                ? deliveredDate.toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "N/A";

              return (
                <tr
                  key={delivery.id}
                  className={index % 2 === 0 ? "bg-amber-50" : "bg-white"}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-900">
                    {delivery.customerName || delivery.recipient || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-900">
                    {delivery.customerPhone || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-900">
                    {delivery.customerAddress || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-900">
                    {delivery.productName || delivery.type || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-900">
                    {delivery.quantity || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-900">
                    {delivery.driverName || delivery.helperName || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-900">
                    {formattedTime}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-900">
                    {formattedDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {delivery.proofOfDelivery ? (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setViewingImage(delivery.proofOfDelivery)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-900 rounded-md transition-colors text-xs font-medium border border-amber-200"
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => {
                            const printWindow = window.open('', '_blank');
                            printWindow.document.write(`
                              <!DOCTYPE html>
                              <html>
                                <head>
                                  <title>Delivery Proof</title>
                                  <style>
                                    * {
                                      margin: 0;
                                      padding: 0;
                                      box-sizing: border-box;
                                    }
                                    @page {
                                      size: letter portrait;
                                      margin: 0.4cm;
                                    }
                                    body {
                                      margin: 0;
                                      padding: 8px;
                                      font-family: Arial, sans-serif;
                                      font-size: 10px;
                                      line-height: 1.3;
                                      color: #333;
                                      height: 100vh;
                                      overflow: hidden;
                                    }
                                    .header {
                                      text-align: center;
                                      margin-bottom: 8px;
                                      padding-bottom: 6px;
                                      border-bottom: 2px solid #d97706;
                                    }
                                    .header h2 {
                                      color: #d97706;
                                      font-size: 16px;
                                      margin: 0;
                                      font-weight: bold;
                                    }
                                    .container {
                                      display: flex;
                                      gap: 10px;
                                      height: calc(100vh - 60px);
                                      max-height: 26.8cm;
                                    }
                                    .info-section {
                                      flex: 0 0 38%;
                                      display: flex;
                                      flex-direction: column;
                                      min-width: 0;
                                    }
                                    .info {
                                      background: #fef3c7;
                                      padding: 8px;
                                      border-radius: 4px;
                                      border: 1px solid #fbbf24;
                                      flex: 1;
                                      display: flex;
                                      flex-direction: column;
                                      overflow: hidden;
                                    }
                                    .info p {
                                      margin: 3px 0;
                                      font-size: 10px;
                                      line-height: 1.4;
                                      word-wrap: break-word;
                                      overflow-wrap: break-word;
                                    }
                                    .info strong {
                                      display: inline-block;
                                      min-width: 90px;
                                      color: #92400e;
                                      font-weight: 600;
                                    }
                                    .image-section {
                                      flex: 1;
                                      display: flex;
                                      flex-direction: column;
                                      align-items: center;
                                      justify-content: center;
                                      min-width: 0;
                                    }
                                    .image-container {
                                      width: 100%;
                                      height: 100%;
                                      max-height: 100%;
                                      display: flex;
                                      align-items: center;
                                      justify-content: center;
                                      background: #f9fafb;
                                      border: 2px solid #e5e7eb;
                                      border-radius: 4px;
                                      padding: 4px;
                                      overflow: hidden;
                                    }
                                    img {
                                      max-width: 100%;
                                      max-height: 100%;
                                      width: auto;
                                      height: auto;
                                      object-fit: contain;
                                      border-radius: 3px;
                                    }
                                    @media print {
                                      @page {
                                        size: letter portrait;
                                        margin: 0.4cm;
                                      }
                                      body {
                                        margin: 0;
                                        padding: 0.4cm;
                                        height: auto;
                                        overflow: visible;
                                      }
                                      .container {
                                        height: calc(27.7cm - 1.2cm);
                                        max-height: calc(27.7cm - 1.2cm);
                                        display: flex;
                                        page-break-inside: avoid;
                                      }
                                      .header {
                                        page-break-after: avoid;
                                      }
                                      .info-section {
                                        page-break-inside: avoid;
                                      }
                                      .info {
                                        page-break-inside: avoid;
                                        break-inside: avoid;
                                      }
                                      .image-section {
                                        page-break-inside: avoid;
                                      }
                                      .image-container {
                                        page-break-inside: avoid;
                                        break-inside: avoid;
                                      }
                                    }
                                  </style>
                                </head>
                                <body>
                                  <div class="header">
                                    <h2>Delivery Proof</h2>
                                  </div>
                                  <div class="container">
                                    <div class="info-section">
                                      <div class="info">
                                        <div>
                                          <p><strong>Order ID:</strong> ${delivery.id}</p>
                                          <p><strong>Customer:</strong> ${delivery.customerName || delivery.recipient || 'N/A'}</p>
                                          <p><strong>Product:</strong> ${delivery.productName || delivery.type || 'N/A'}</p>
                                          <p><strong>Quantity:</strong> ${delivery.quantity || 'N/A'}</p>
                                          <p><strong>Delivery Person:</strong> ${delivery.driverName || delivery.helperName || delivery.deliveryPerson || delivery.driver || 'N/A'}</p>
                                          <p><strong>Time:</strong> ${formattedTime}</p>
                                          <p><strong>Date:</strong> ${formattedDate}</p>
                                          <p><strong>Status:</strong> ${getStatusLabel(delivery.status)}</p>
                                          ${delivery.customerAddress ? `<p><strong>Address:</strong> ${delivery.customerAddress}</p>` : ''}
                                          ${delivery.customerPhone ? `<p><strong>Phone:</strong> ${delivery.customerPhone}</p>` : ''}
                                        </div>
                                      </div>
                                    </div>
                                    <div class="image-section">
                                      <div class="image-container">
                                        <img src="${delivery.proofOfDelivery}" alt="Delivery Proof" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
                                        <div style="display: none; text-align: center; color: #999; padding: 20px;">
                                          <p>Image could not be loaded</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </body>
                              </html>
                            `);
                            printWindow.document.close();
                            setTimeout(() => {
                              printWindow.print();
                            }, 250);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-800 rounded-md transition-colors text-xs font-medium border border-blue-200"
                        >
                          <Printer size={14} />
                          <span>Print</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic text-xs">No proof</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                        delivery.status === "completed"
                          ? "bg-green-600 text-green-100"
                          : delivery.status === "pending"
                          ? "bg-yellow-600 text-yellow-100"
                          : delivery.status === "rejected"
                          ? "bg-red-600 text-red-100"
                          : "bg-gray-600 text-gray-100"
                      }`}
                    >
                      {getStatusLabel(delivery.status) || "Unknown"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {sortedDeliveries.length === 0 && (
          <div className="text-center py-8 text-amber-600">
            No deliveries available.
          </div>
          )}
          </div>
        </div>
      </div>

      {/* Image View Modal */}
      {viewingImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto relative">
            <div className="sticky top-0 bg-gradient-to-r from-amber-600 to-orange-600 text-white p-4 flex justify-between items-center z-10">
              <h3 className="text-xl font-bold">Proof of Delivery</h3>
              <button
                onClick={() => setViewingImage(null)}
                className="text-white hover:text-amber-100 transition-colors p-2 hover:bg-amber-700 rounded-full"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 flex justify-center items-center min-h-[400px]">
              <img
                src={viewingImage}
                alt="Proof of Delivery"
                className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
                onError={(e) => {
                  console.error("Error loading image:", e);
                  e.target.style.display = "none";
                  e.target.nextSibling.style.display = "block";
                }}
              />
              <div className="hidden text-center text-gray-500 p-8">
                <p className="text-lg font-semibold mb-2">Failed to load image</p>
                <p className="text-sm">The proof of delivery image could not be displayed.</p>
              </div>
            </div>
            <div className="sticky bottom-0 bg-amber-50 border-t border-amber-200 p-4 flex justify-end">
              <button
                onClick={() => setViewingImage(null)}
                className="px-6 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-lg transition-colors font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryRecords;
