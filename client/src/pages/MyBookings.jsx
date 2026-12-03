
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = (
  import.meta.env.VITE_API_URL ||
  "https://rentbazar-backend-dev.onrender.com"
).replace(/\/$/, "");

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
      };

      const [bookingResponse, kycResponse] = await Promise.all([
        fetch(`${API}/api/bookings/my-bookings`, { headers }),
        fetch(`${API}/api/kyc/my-status`, { headers }),
      ]);

      const bookingData = await bookingResponse.json();

      if (!bookingResponse.ok) {
        throw new Error(bookingData.message || "Failed to load bookings.");
      }

      setBookings(
        Array.isArray(bookingData.bookings) ? bookingData.bookings : []
      );

      const kycData = await kycResponse.json();

      if (!kycResponse.ok) {
        throw new Error(kycData.message || "Failed to load KYC details.");
      }

      setKycRequests(
        Array.isArray(kycData.requests)
          ? kycData.requests
          : Array.isArray(kycData.kycRequests)
          ? kycData.kycRequests
          : []
      );
    } catch (err) {
      console.error("MY BOOKINGS ERROR:", err);
      setError(err.message || "Unable to connect to server.");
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

  const getProductId = (booking) =>
    String(
      booking.productId ||
      booking.product?._id ||
      booking.product ||
      ""
    );

  const getBookingForKyc = (kyc) =>
    bookings.find(
      (booking) => getProductId(booking) === String(kyc.productId)
    );

  const getKycBadge = (status) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getDocumentLink = (url, label) => {
    if (!url) {
      return (
        <span className="text-gray-400 text-sm">
          {label} not available
        </span>
      );
    }

    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline text-sm font-semibold"
      >
        View {label}
      </a>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto" />
          <h2 className="text-xl font-semibold mt-4">
            Loading your details...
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
              View your bookings and KYC verification status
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
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-5">
            My KYC Requests ({kycRequests.length})
          </h2>

          {kycRequests.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-800">
                No KYC requests found
              </h3>
              <p className="text-gray-500 mt-2">
                Your submitted product verification requests will appear here.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {kycRequests.map((kyc) => {
                const booking = getBookingForKyc(kyc);
                const status = String(kyc.status || "").toLowerCase();
                const alreadyPaid =
                  booking?.paymentStatus?.toLowerCase() === "paid";

                return (
                  <div
                    key={kyc._id}
                    className="bg-white rounded-xl shadow-md p-5"
                  >
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {booking?.productName || `Product ID: ${kyc.productId}`}
                        </h3>
                        <p className="text-xs text-gray-400 mt-1">
                          Submitted: {formatDateTime(kyc.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`text-xs px-3 py-1 rounded-full font-bold capitalize whitespace-nowrap ${getKycBadge(status)}`}
                      >
                        {status || "Unknown"}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <strong className="text-gray-800">Name:</strong>{" "}
                        {kyc.name || "N/A"}
                      </p>
                      <p>
                        <strong className="text-gray-800">Phone:</strong>{" "}
                        {kyc.phone || "N/A"}
                      </p>
                      <p>
                        <strong className="text-gray-800">Email:</strong>{" "}
                        {kyc.email || "N/A"}
                      </p>
                      <p>
                        <strong className="text-gray-800">Address:</strong>{" "}
                        {kyc.address || "N/A"}
                      </p>
                    </div>

                    <div className="border-t mt-4 pt-4 space-y-3">
                      <h4 className="font-bold text-gray-800">
                        Submitted Documents
                      </h4>

                      <div className="flex flex-col gap-2">
                        {getDocumentLink(
                          kyc.drivingLicenseUrl,
                          "Driving License"
                        )}
                        {getDocumentLink(
                          kyc.addressProofUrl,
                          "Address Proof"
                        )}
                        {getDocumentLink(kyc.selfieUrl, "Selfie")}
                      </div>
                    </div>

                    {status === "pending" && (
                      <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="font-semibold text-yellow-800">
                          Verification Pending
                        </p>
                        <p className="text-sm text-yellow-700 mt-1">
                          Your documents are under review. Payment will be
                          available after admin approval.
                        </p>
                      </div>
                    )}

                    {status === "verified" && (
                      <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="font-semibold text-green-800">
                          KYC Verified Successfully
                        </p>

                        {alreadyPaid ? (
                          <p className="text-sm text-green-700 mt-2">
                            Payment completed for this product.
                          </p>
                        ) : (
                          <>
                            <p className="text-sm text-green-700 mt-1 mb-3">
                              Your product is approved. You can now proceed
                              with payment.
                            </p>

                            <Link
                              to={`/payment/${kyc.productId}`}
                              className="block text-center bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-4 rounded-lg transition"
                            >
                              Pay Now
                            </Link>
                          </>
                        )}
                      </div>
                    )}

                    {status === "rejected" && (
                      <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                        <p className="font-semibold text-red-800">
                          KYC Verification Rejected
                        </p>
                        <p className="text-sm text-red-700 mt-1">
                          {kyc.rejectionReason ||
                            "Your documents could not be verified."}
                        </p>
                        <p className="text-xs text-red-600 mt-2">
                          Please submit your KYC again for this product.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-5">
            Booking History ({bookings.length})
          </h2>

          {bookings.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-8 text-center">
              <p className="text-gray-500">
                You haven't completed any bookings yet.
              </p>
              <Link
                to="/rentals"
                className="inline-block mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition"
              >
                Browse Rentals
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookings.map((booking) => (
                <div
                  key={booking._id}
                  className="bg-white rounded-xl shadow-md overflow-hidden"
                >
                  {booking.productImage ? (
                    <img
                      src={booking.productImage}
                      alt={booking.productName}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}

                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {booking.productName}
                    </h3>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p>
                        <strong>Booking ID:</strong>{" "}
                        {booking.bookingId || booking._id}
                      </p>
                      <p>
                        <strong>Start:</strong>{" "}
                        {formatDate(booking.startDate)}
                      </p>
                      <p>
                        <strong>End:</strong>{" "}
                        {formatDate(booking.endDate)}
                      </p>
                      <p>
                        <strong>Amount:</strong> ₹{booking.amount}
                      </p>
                      <p>
                        <strong>Booking Status:</strong>{" "}
                        {booking.status || "N/A"}
                      </p>
                      <p>
                        <strong>Payment Status:</strong>{" "}
                        {booking.paymentStatus || "Not paid"}
                      </p>
                    </div>

                    <p className="text-xs text-gray-400 mt-4">
                      Created: {formatDateTime(booking.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default MyBookings;
