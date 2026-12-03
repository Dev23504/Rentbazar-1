
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API =
  (import.meta.env.VITE_API_URL ||
    "https://rentbazar-backend-dev.onrender.com").replace(/\/$/, "");

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [kycRequests, setKycRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login first.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [bookingResponse, kycResponse] = await Promise.all([
        fetch(`${API}/api/bookings/my-bookings`, {
          method: "GET",
          headers,
        }),
        fetch(`${API}/api/kyc/my-status`, {
          method: "GET",
          headers,
        }),
      ]);

      const bookingData = await bookingResponse.json();

      if (!bookingResponse.ok) {
        setError(bookingData.message || "Failed to load bookings.");
        return;
      }

      setBookings(
        Array.isArray(bookingData.bookings)
          ? bookingData.bookings
          : []
      );

      if (kycResponse.ok) {
        const kycData = await kycResponse.json();

        setKycRequests(
          Array.isArray(kycData.requests)
            ? kycData.requests
            : Array.isArray(kycData.kycRequests)
            ? kycData.kycRequests
            : []
        );
      } else {
        setKycRequests([]);
        console.error("KYC STATUS ERROR:", await kycResponse.text());
      }
    } catch (error) {
      console.error("MY BOOKINGS ERROR:", error);
      setError("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getBookings();
  }, [getBookings]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getKycForBooking = (booking) => {
    return kycRequests.find(
      (kyc) =>
        String(kyc.productId) === String(booking.productId) ||
        String(kyc.productId) === String(booking.product?._id)
    );
  };

  const getKycBadge = (status) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto" />
          <h2 className="text-xl font-semibold mt-4">
            Loading bookings...
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Bookings
            </h1>
            <p className="text-gray-500 mt-1">
              {bookings.length} booking
              {bookings.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <button
            onClick={getBookings}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-semibold transition"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-10 text-center">
            <h2 className="text-xl font-semibold mb-3">
              No Bookings Yet
            </h2>
            <p className="text-gray-500 mb-6">
              You haven't booked anything yet.
            </p>
            <Link
              to="/rentals"
              className="inline-block bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition"
            >
              Browse Rentals
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => {
              const kyc = getKycForBooking(booking);
              const kycStatus = kyc?.status;

              return (
                <div
                  key={booking._id}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition"
                >
                  {booking.productImage ? (
                    <img
                      src={booking.productImage}
                      alt={booking.productName}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex justify-between items-start gap-3 mb-4">
                      <h2 className="text-xl font-bold text-gray-900">
                        {booking.productName}
                      </h2>

                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold whitespace-nowrap">
                        {booking.status}
                      </span>
                    </div>

                    <div className="space-y-2 text-gray-600">
                      <p>
                        <span className="font-semibold text-gray-800">
                          Start:
                        </span>{" "}
                        {formatDate(booking.startDate)}
                      </p>

                      <p>
                        <span className="font-semibold text-gray-800">
                          End:
                        </span>{" "}
                        {formatDate(booking.endDate)}
                      </p>

                      <p>
                        <span className="font-semibold text-gray-800">
                          Amount:
                        </span>{" "}
                        ₹{booking.amount}
                      </p>

                      <p>
                        <span className="font-semibold text-gray-800">
                          Payment:
                        </span>{" "}
                        <span className="font-semibold text-green-600">
                          {booking.paymentStatus || "Not paid"}
                        </span>
                      </p>
                    </div>

                    <div className="border-t mt-5 pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-gray-900">
                          KYC Verification
                        </h3>

                        <span
                          className={`text-xs px-3 py-1 rounded-full font-semibold capitalize ${getKycBadge(
                            kycStatus
                          )}`}
                        >
                          {kycStatus || "Not Submitted"}
                        </span>
                      </div>

                      {!kyc && (
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-sm text-gray-600">
                            KYC details are not available for this booking yet.
                          </p>
                        </div>
                      )}

                      {kycStatus === "pending" && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="font-semibold text-yellow-800">
                            Your KYC is under review
                          </p>
                          <p className="text-sm text-yellow-700 mt-1">
                            Our team is checking your documents. Please wait for approval.
                          </p>
                        </div>
                      )}

                      {kycStatus === "verified" && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <p className="font-semibold text-green-800">
                            Your KYC has been approved!
                          </p>
                          <p className="text-sm text-green-700 mt-1 mb-3">
                            You can now proceed with payment.
                          </p>

                          <Link
                            to={`/payment/${kyc._id}`}
                            className="block text-center bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-4 rounded-lg transition"
                          >
                            Proceed to Payment
                          </Link>
                        </div>
                      )}

                      {kycStatus === "rejected" && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <p className="font-semibold text-red-800">
                            KYC Verification Rejected
                          </p>
                          <p className="text-sm text-red-700 mt-1">
                            {kyc.rejectionReason ||
                              "Your documents could not be verified. Please contact support."}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="border-t mt-5 pt-4">
                      <p className="text-xs text-gray-400">
                        Booking created
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatDateTime(booking.createdAt)}
                      </p>
                    </div>

                    {booking.bookingId && (
                      <p className="text-xs text-gray-400 mt-3 break-all">
                        Booking ID: {booking.bookingId}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
