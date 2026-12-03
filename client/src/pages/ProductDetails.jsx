
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Star } from "lucide-react";
import products from "../data/product";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dbProduct, setDbProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const userProducts = (() => {
    try {
      return JSON.parse(localStorage.getItem("userProducts") || "[]");
    } catch {
      return [];
    }
  })();

  const localProduct = [...products, ...userProducts].find(
    (item) => String(item.id) === String(id)
  );

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setApiError("");

        const response = await fetch(
          `${API}/api/products/${encodeURIComponent(id)}`
        );

        if (response.status === 404) {
          if (isMounted) setDbProduct(null);
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch product");
        }

        if (isMounted) {
          setDbProduct(data.product || data);
        }
      } catch (error) {
        console.error("Product Details Error:", error);

        if (isMounted) {
          setApiError(error.message || "Unable to load product");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (!localProduct) {
      fetchProduct();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  const product = localProduct || dbProduct;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600 text-lg">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-700">
            Product Not Found
          </h1>

          <p className="text-gray-500 mt-3">
            {apiError ||
              "The rental product you are looking for does not exist."}
          </p>

          <button
            onClick={() => navigate("/rentals")}
            className="mt-6 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Back to Rentals
          </button>
        </div>
      </div>
    );
  }

  const productId = product._id || product.id;
  const productTitle = product.title || product.name || "";
  const productImage = product.image || product.imageUrl || "";
  const productPrice = product.price ?? product.pricePerDay ?? 0;

  return (
    <div className="min-h-screen bg-gray-100 py-10">
      <div className="max-w-6xl mx-auto px-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-green-600 mb-6 font-medium"
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="h-[450px] md:h-[550px] bg-gray-100">
              <img
                src={productImage}
                alt={productTitle}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://via.placeholder.com/800x600?text=Image+Not+Found";
                }}
              />
            </div>

            <div className="p-8 md:p-10">
              <span className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
                {product.category}
              </span>

              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mt-5">
                {productTitle}
              </h1>

              <div className="flex flex-wrap items-center gap-5 mt-5">
                <span className="flex items-center gap-1 text-yellow-500 font-semibold">
                  <Star size={18} fill="currentColor" />
                  {product.rating || 5}
                </span>

                <span className="flex items-center gap-1 text-gray-500">
                  <MapPin size={18} />
                  {product.location}
                </span>
              </div>

              <p className="text-gray-600 mt-6 leading-7">
                {product.description ||
                  `Rent ${productTitle} easily through RentBazar. This product is available for short-term and daily rental. Choose your rental dates and complete the booking securely.`}
              </p>

              <div className="grid grid-cols-2 gap-4 mt-7">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-semibold mt-1">
                    {product.category}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-500">Location</p>
                  <p className="font-semibold mt-1">
                    {product.location}
                  </p>
                </div>
              </div>

              <div className="border-t border-b py-6 my-7">
                <p className="text-gray-500">Rental Price</p>

                <div className="flex items-end gap-2 mt-2">
                  <h2 className="text-4xl font-bold text-green-600">
                    ₹{productPrice}
                  </h2>

                  <span className="text-gray-500 mb-1">
                    / day
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/rental/${productId}`)}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl text-lg font-bold transition duration-300 shadow-md hover:shadow-lg"
              >
                Rent Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
