import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  Package,
  Truck,
  CreditCard,
  CalendarDays,
  MapPin,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  fetchAdminOrders,
  fetchAdminOrder,
  updateAdminOrder,
} from "../../api/orders";
import {
  OrderItem,
  OrderPayment,
  Order,
  OrderFilters,
} from "../../types/orders";

interface PaginatedResponse {
  count: number;
  results: Order[];
}

const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const DELIVERY_STATUSES = ["not_shipped", "in_transit", "delivered"];

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

const formatCurrency = (value: string | number) =>
  `Kes ${Number(value).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value: string | null) => {
  if (!value) return "-";

  return new Date(value).toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatLabel = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const statusColor = (value: string) => {
  switch (value) {
    case "paid":
    case "delivered":
      return "bg-green-100 text-green-700";

    case "processing":
    case "in_transit":
      return "bg-blue-100 text-blue-700";

    case "shipped":
      return "bg-indigo-100 text-indigo-700";

    case "pending":
    case "not_shipped":
      return "bg-yellow-100 text-yellow-700";

    case "cancelled":
    case "failed":
      return "bg-red-100 text-red-700";

    case "refunded":
      return "bg-purple-100 text-purple-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
};

const OrderManagement = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [search, setSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editOrderStatus, setEditOrderStatus] = useState("");
  const [editDeliveryStatus, setEditDeliveryStatus] = useState("");

  const pageSize = 10;
  const totalPages = Math.ceil(totalOrders / pageSize);

  // Load Orders
  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params: OrderFilters = {
        page: currentPage,
        page_size: pageSize,
      };

      if (search.trim()) params.q = search.trim();
      if (orderStatus) params.status = orderStatus;
      if (deliveryStatus) params.delivery_status = deliveryStatus;
      if (paymentStatus) params.payment_status = paymentStatus;

      const response = await fetchAdminOrders(params);

      const data: PaginatedResponse = response.data;

      setOrders(data.results ?? []);
      setTotalOrders(data.count ?? 0);
    } catch (err: any) {
      console.error("Error in loading orders.", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load orders. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, orderStatus, deliveryStatus, paymentStatus]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  //View Order Details
  const openOrderDetails = async (orderId: number) => {
    try {
      setDetailLoading(true);
      setError("");
      setSelectedOrder(null);

      const response = await fetchAdminOrder(orderId);
      const order: Order = response.data;

      setSelectedOrder(order);
      setEditOrderStatus(order.order_status);
      setEditDeliveryStatus(order.delivery_status);
    } catch (err: any) {
      console.error("Error loading order details", err);
      setError(err.response?.data?.detail || "Unable to load order details.");
    } finally {
      setDetailLoading(false);
    }
  };

  //Update Order Status
  const handleUpdateOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedOrder) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await updateAdminOrder(selectedOrder.id, {
        order_status: editOrderStatus,
        delivery_status: editDeliveryStatus,
      });

      setSuccess("Order updated successfully.");

      //Refresh order details and the table
      const response = await fetchAdminOrder(selectedOrder.id);
      const updatedOrder: Order = response.data;

      setSelectedOrder(updatedOrder);
      setEditOrderStatus(updatedOrder.order_status);
      setEditDeliveryStatus(updatedOrder.delivery_status);

      await loadOrders();
    } catch (err: any) {
      console.error("Error updating order", err);

      const data = err.response?.data;

      if (data && typeof data === "object") {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const message = Array.isArray(value)
              ? value.join(", ")
              : String(value);

            return `${field}: ${message}`;
          })
          .join(" | ");

        setError(messages || "Unable to update order.");
      } else {
        setError("Unable to update order. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setOrderStatus("");
    setDeliveryStatus("");
    setPaymentStatus("");
    setCurrentPage(1);
  };

  const closeDetails = () => {
    setSelectedOrder(null);
    setError("");
  };

  const getPaymentSummary = (order: Order) => {
    if (!order.payments?.length) return "No payment";

    if (order.payments.some((payment) => payment.payment_status === "paid")) {
      return "Paid";
    }

    if (
      order.payments.some((payment) => payment.payment_status === "refunded")
    ) {
      return "Refunded";
    }

    if (order.payments.some((payment) => payment.payment_status === "failed")) {
      return "Failed";
    }

    return "Pending";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mt-1 rounded-lg py-3 px-6 text-gray-700 dark:text-white text-sm bg-white dark:bg-gray-800 shadow-md">
              Monitor customer orders, payments and deliveries.
            </p>
          </div>
          <button
            onClick={loadOrders}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white dark:bg-gray-800 px-4 py-3 text-sm font-medium text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 shadow-md"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh Orders
          </button>
        </div>

        {/* Notifications */}
        {error && !selectedOrder && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white dark:bg-gray-800 p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-700 dark:text-white">
                  Total Orders
                </p>
                <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                  {totalOrders}
                </h2>
              </div>
              <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                <Package size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white dark:bg-gray-800 p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-white">
                  Orders on This Page
                </p>
                <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                  {orders.length}
                </h2>
              </div>
              <div className="rounded-lg bg-green-50 p-3 text-green-600">
                <Truck size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCurrentPage(1);
            loadOrders();
          }}
          className="mb-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white dark:bg-gray-800 p-4 shadow-sm md:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order number, customer or email..."
              className="w-full rounded-lg border border-gray-300 dark:text-white dark:bg-gray-700 py-3 pl-10 pr-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700"
          >
            Search
          </button>
        </form>

        {/* Filters */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={orderStatus}
            onChange={(e) => {
              setOrderStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-white dark:bg-gray-800 px-4 py-3 text-sm dark:text-white  outline-none focus:border-indigo-500 shadow-sm"
          >
            <option value="">All Order Statuses</option>
            {ORDER_STATUSES.map((value) => (
              <option
                key={value}
                value={value}
                className="bg-white dark:bg-gray-800"
              >
                {formatLabel(value)}
              </option>
            ))}
          </select>
          <select
            value={deliveryStatus}
            onChange={(e) => {
              setDeliveryStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-white dark:bg-gray-800 px-4 py-3 text-sm dark:text-white  outline-none focus:border-indigo-500 shadow-sm"
          >
            <option value="">All Delivery Statuses</option>
            {DELIVERY_STATUSES.map((value) => (
              <option
                key={value}
                value={value}
                className="bg-white dark:bg-gray-800"
              >
                {formatLabel(value)}
              </option>
            ))}
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-white dark:bg-gray-800 px-4 py-3 dark:text-white  text-sm outline-none focus:border-indigo-500 shadow-sm"
          >
            <option value="">All Payment Statuses</option>
            {PAYMENT_STATUSES.map((value) => (
              <option
                key={value}
                value={value}
                className="bg-white dark:bg-gray-800"
              >
                {formatLabel(value)}
              </option>
            ))}
          </select>
          <button
            onClick={clearFilters}
            className="rounded-lg border border-gray-300 bg-white dark:bg-gray-800 px-4 py-3 text-sm font-medium text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600 shadow-sm"
          >
            Clear Filters
          </button>
        </div>

        {/* Orders Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:bg-gray-800 shadow-sm">
          <div className="border-b border-gray-200 px-5 py-4">
            <h2 className="font-semibold text-gray-900 dark:text-white text-center text-lg">
              Customer Orders
            </h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-gray-500 dark:text-white">
              <RefreshCw size={22} className="animate-spin" />
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="dark:text-white">
              <Package size={42} className="mx-auto mb-3 text-gray-300 " />
              <h3 className="font-semibold text-gray-700">No orders found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800 text-xs uppercase text-gray-500 dark:text-white border-b border-gray-200">
                    <tr>
                      <th className="px-5 py-4">Order</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Total</th>
                      <th className="px-5 py-4">Order Status</th>
                      <th className="px-5 py-4">Payment</th>
                      <th className="px-5 py-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900 dark:text-white">
                            #{order.order_number.slice(0, 8).toUpperCase()}
                          </p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-white">
                            ID: {order.id}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-800 dark:text-white">
                            {order.customer_name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-white">
                            {order.customer_email}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-gray-600 dark:text-white">
                          {formatDate(order.created_at)}
                        </td>
                        <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(order.order_status)}`}
                          >
                            {formatLabel(order.order_status)}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(getPaymentSummary(order).toLowerCase())}`}
                          >
                            {getPaymentSummary(order)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => openOrderDetails(order.id)}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-2 py-1 text-sm font-medium text-indigo-600 hover:bg-indigo-100"
                          >
                            <Eye size={16} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500 dark:text-white">
                  Showing {(currentPage - 1) * pageSize + 1} to{" "}
                  {Math.min(currentPage * pageSize, totalOrders)} of{" "}
                  {totalOrders} orders
                </p>
                <div className="flex items-center gap-3">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                    className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="text-sm text-gray-600 dark:text-white">
                    Page {currentPage} of {Math.max(totalPages, 1)}
                  </span>
                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((page) => page + 1)}
                    className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {/* Loading Order Details */}
      {detailLoading && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-5 text-gray-600 dark:text-white shadow-xl">
            <RefreshCw size={20} className="animate-spin" />
            Loading order details...
          </div>
        </div>
      )}
      {/* Order details modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-4xl rounded-2xl bg-white dark:bg-gray-900 shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Order Details
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-white">
                  Order #{selectedOrder.order_number}
                </p>
              </div>
              <button
                onClick={closeDetails}
                className="rounded-lg p-2 text-gray-500 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X size={22} />
              </button>
            </div>
            <div className="max-h-[75vh] space-y-6 overflow-y-auto p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Customer Shipping Information */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-gray-200 p-4 bg-gray-100 dark:bg-gray-800">
                  <div className="mb-3 flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                    <User size={18} className="text-indigo-600" />
                    Customer Information
                  </div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedOrder.customer_name}
                  </p>
                  <p className="mt-1 text-sm text-gray-500 dark:text-white">
                    {selectedOrder.customer_email}
                  </p>
                  <p className="mt-1 text-xs text-gray-400 dark:text-white">
                    Customer ID: {selectedOrder.user}
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200 p-4 bg-gray-100 dark:bg-gray-800">
                  <div className="mb-3 flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                    <MapPin size={18} className="text-indigo-600" />
                    Shipping Address
                  </div>
                  <p className="whitespace-pre-line text-sm text-gray-600 dark:text-white">
                    {selectedOrder.shipping_address}
                  </p>
                </div>
              </div>
              {/* Order Information */}
              <div className="rounded-xl border border-gray-200 p-4 bg-gray-100 dark:bg-gray-800">
                <div className="mb-3 flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                  <CalendarDays size={18} className="text-indigo-600" />
                  Order Information
                </div>
                <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-gray-500 dark:text-white">Order Date</p>
                    <p className="mt-1 font-medium text-gray-900 dark:text-white">
                      {formatDate(selectedOrder.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-white">
                      Last Updated
                    </p>
                    <p className="mt-1 font-medium text-gray-900 dark:text-white">
                      {formatDate(selectedOrder.updated_at)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ordered Products */}
              <div>
                <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
                  Ordered Products
                </h3>
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full min-w-auto text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-white">
                      <tr>
                        <th className="px-4 py-3 text-left">Product</th>
                        <th className="px-4 py-3 text-center">Quantity</th>
                        <th className="px-4 py-3 text-right">Price</th>
                        <th className="px-4 py-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {item.product_image ? (
                                <img
                                  src={item.product_image}
                                  alt={item.product_name}
                                  className="h-12 w-12 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                                  <Package size={20} />
                                </div>
                              )}
                              <span className="font-medium text-gray-800 dark:text-white">
                                {item.product_name}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {formatCurrency(item.price)}
                          </td>

                          <td className="px-4 py-3 text-right font-medium">
                            {formatCurrency(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 flex justify-end">
                  <div className="rounded-lg bg-gray-50 px-5 py-4 text-right">
                    <p className="text-sm text-gray-500">Order Total</p>
                    <p className="mt-1 text-xl font-bold text-gray-900">
                      {formatCurrency(selectedOrder.total)}
                    </p>
                  </div>
                </div>
              </div>
              {/* Payment history */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <CreditCard size={19} className="text-indigo-600" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Payment History
                  </h3>
                </div>
                {selectedOrder.payments.length === 0 ? (
                  <p className="rounded-lg bg-gray-50 dark:bg-gray-800 p-4 text-sm text-gray-500 dark:text-white">
                    No payment records found for this order.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedOrder.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="rounded-xl border border-gray-200 p-4"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {formatLabel(payment.payment_method)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-white">
                              Transaction:{" "}
                              {payment.transaction_id || "Not available"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500 dark:text-white">
                              {formatDate(
                                payment.paid_at || payment.created_at,
                              )}
                            </p>
                          </div>
                          <div className="sm:text-right">
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {formatCurrency(payment.amount)}
                            </p>
                            <span
                              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${statusColor(payment.payment_status)}`}
                            >
                              {formatLabel(payment.payment_status)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {/* Update Order status */}
              <form
                onSubmit={handleUpdateOrder}
                className="rounded-xl border border-indigo-100 bg-indigo-50/50 dark:bg-gray-800 p-5"
              >
                <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">
                  Update Order Status
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white">
                      Order Status
                    </label>
                    <select
                      value={editOrderStatus}
                      onChange={(e) => setEditOrderStatus(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white dark:bg-gray-700 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      {ORDER_STATUSES.map((value) => (
                        <option key={value} value={value}>
                          {formatLabel(value)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-white">
                      Delivery Status
                    </label>

                    <select
                      value={editDeliveryStatus}
                      onChange={(e) => setEditDeliveryStatus(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white dark:bg-gray-700 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      {DELIVERY_STATUSES.map((value) => (
                        <option key={value} value={value}>
                          {formatLabel(value)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditOrderStatus(selectedOrder.order_status);
                      setEditDeliveryStatus(selectedOrder.delivery_status);
                      setError("");
                    }}
                    disabled={saving}
                    className="rounded-lg border border-gray-300 bg-white dark:bg-gray-700 px-5 py-3 text-sm font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-500 disabled:opacity-50"
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white  hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {saving && <RefreshCw size={16} className="animate-spin" />}
                    {saving ? "Updating..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
            <div className="flex justify-end border-t border-gray-200 px-6 py-4">
              <button
                onClick={closeDetails}
                className="rounded-lg border border-gray-300 bg-white dark:bg-gray-700 px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-500"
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
export default OrderManagement;
