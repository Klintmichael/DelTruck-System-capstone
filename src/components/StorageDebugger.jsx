import React, { useState, useEffect } from "react";
import { Database, Trash2, RefreshCw } from "lucide-react";
import useStore from "../store/useStore";

const StorageDebugger = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [storageInfo, setStorageInfo] = useState(null);
  const { deliveries, pendingVerifications, orders } = useStore();

  const calculateStorage = () => {
    try {
      const store = localStorage.getItem("deltruck-storage");
      if (!store) {
        setStorageInfo({
          error: "No storage found",
        });
        return;
      }

      const bytes = new Blob([store]).size;
      const kb = (bytes / 1024).toFixed(2);
      const mb = (bytes / 1024 / 1024).toFixed(2);
      const maxMB = 5; // Conservative estimate
      const percentUsed = ((bytes / (maxMB * 1024 * 1024)) * 100).toFixed(1);

      // Parse the store
      const parsed = JSON.parse(store);
      const deliveriesCount = parsed.state?.deliveries?.length || 0;
      const pendingCount = parsed.state?.pendingVerifications?.length || 0;
      const ordersCount = parsed.state?.orders?.length || 0;

      // Count deliveries with proof
      const deliveriesWithProof =
        parsed.state?.deliveries?.filter((d) => d.proofOfDelivery)?.length || 0;
      const pendingWithProof =
        parsed.state?.pendingVerifications?.filter((d) => d.proofOfDelivery)
          ?.length || 0;

      setStorageInfo({
        bytes,
        kb,
        mb,
        percentUsed,
        deliveriesCount,
        pendingCount,
        ordersCount,
        deliveriesWithProof,
        pendingWithProof,
      });
    } catch (error) {
      setStorageInfo({
        error: error.message,
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      calculateStorage();
    }
  }, [isOpen, deliveries, pendingVerifications, orders]);

  const clearStorage = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all data? This will delete all orders, deliveries, and images."
      )
    ) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const inspectDeliveries = () => {
    const store = JSON.parse(localStorage.getItem("deltruck-storage"));
    console.log("=== STORAGE INSPECTOR ===");
    console.log("Full store:", store);
    console.log("\n=== DELIVERIES ===");
    store.state?.deliveries?.forEach((d, i) => {
      console.log(`\nDelivery ${i}:`, {
        id: d.id,
        customerName: d.customerName,
        productName: d.productName,
        status: d.status,
        hasProof: !!d.proofOfDelivery,
        proofLength: d.proofOfDelivery?.length || 0,
        proofPreview: d.proofOfDelivery?.substring(0, 50) + "...",
      });
    });
    console.log("\n=== PENDING VERIFICATIONS ===");
    store.state?.pendingVerifications?.forEach((d, i) => {
      console.log(`\nPending ${i}:`, {
        id: d.id,
        customerName: d.customerName,
        productName: d.productName,
        hasProof: !!d.proofOfDelivery,
        proofLength: d.proofOfDelivery?.length || 0,
      });
    });
    alert("Check browser console for detailed storage inspection!");
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 transition-all z-50"
        title="Open Storage Debugger"
      >
        <Database size={24} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-gray-800 text-white p-4 rounded-lg shadow-2xl w-96 max-h-[80vh] overflow-y-auto z-50">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Database size={20} />
          <h3 className="font-bold">Storage Debugger</h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-400 hover:text-white"
        >
          ✕
        </button>
      </div>

      {storageInfo?.error ? (
        <div className="text-red-400 text-sm">{storageInfo.error}</div>
      ) : storageInfo ? (
        <div className="space-y-3 text-sm">
          <div className="bg-gray-700 p-3 rounded">
            <div className="font-semibold mb-2">Storage Usage</div>
            <div className="space-y-1">
              <div>Size: {storageInfo.mb} MB</div>
              <div>Used: {storageInfo.percentUsed}%</div>
              <div className="w-full bg-gray-600 rounded-full h-2 mt-2">
                <div
                  className={`h-2 rounded-full ${
                    storageInfo.percentUsed > 80
                      ? "bg-red-500"
                      : storageInfo.percentUsed > 50
                      ? "bg-yellow-500"
                      : "bg-green-500"
                  }`}
                  style={{
                    width: `${Math.min(storageInfo.percentUsed, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="bg-gray-700 p-3 rounded">
            <div className="font-semibold mb-2">Data Counts</div>
            <div className="space-y-1">
              <div>📦 Orders: {storageInfo.ordersCount}</div>
              <div>
                ✅ Deliveries: {storageInfo.deliveriesCount} (
                {storageInfo.deliveriesWithProof} with proof)
              </div>
              <div>
                ⏳ Pending: {storageInfo.pendingCount} (
                {storageInfo.pendingWithProof} with proof)
              </div>
            </div>
          </div>

          <div className="bg-gray-700 p-3 rounded">
            <div className="font-semibold mb-2">Current State</div>
            <div className="space-y-1">
              <div>Deliveries: {deliveries.length}</div>
              <div>Pending Verifications: {pendingVerifications.length}</div>
              <div>Orders: {orders.length}</div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={calculateStorage}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition-colors"
            >
              <RefreshCw size={16} />
              <span>Refresh Stats</span>
            </button>

            <button
              onClick={inspectDeliveries}
              className="w-full flex items-center justify-center space-x-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded transition-colors"
            >
              <Database size={16} />
              <span>Inspect in Console</span>
            </button>

            <button
              onClick={clearStorage}
              className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded transition-colors"
            >
              <Trash2 size={16} />
              <span>Clear All Data</span>
            </button>
          </div>

          <div className="text-xs text-gray-400 bg-gray-700 p-2 rounded">
            💡 Tip: Images are stored as base64 in localStorage. They persist
            across page refreshes but have a ~5-10MB total limit.
          </div>
        </div>
      ) : (
        <div>Loading...</div>
      )}
    </div>
  );
};

export default StorageDebugger;
