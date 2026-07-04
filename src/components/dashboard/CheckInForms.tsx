import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import {
  FileText,
  Clock,
  AlertTriangle,
  ArrowRight,
  Shield,
  RotateCcw,
  Package,
  MessageSquare,
  Check,
  Stethoscope,
} from "lucide-react";
import { Button } from "../ui/Button";
import { CartProductSkeleton } from "./CartProductSkeleton";
import { FormModal } from "./FormModal";
import { getUserCartProductsV2 } from "../../services/api";
import { ONBOARDING_BASE_URL } from "../../constants/site";
import { buildOrderOpTestUrl, panelApi } from "../../services/api/config";
import { storage } from "../../utils/storage";
import type { CartProduct } from "../../types/products";

interface OrderIntakeData {
  first_name: string;
  last_name: string;
  address: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  email: string;
  phone: string;
  therapy: string;
  stage: string;
  order_id: string;
  intake_id: string;
  unique_id: string;
  prescription_id: string | null;
  intake_form_id: string;
}

interface ApiResponse {
  status: string;
  message: string;
  data: OrderIntakeData;
}

interface CheckInFormsProps {
  onFormCompleted?: () => Promise<void>;
  onContinueToDashboard?: () => void;
}

export function CheckInForms({
  onFormCompleted,
  onContinueToDashboard,
}: CheckInFormsProps) {
  const navigate = useNavigate();
  const [products, setProducts] = useState<CartProduct[]>([]);
  const [allProducts, setAllProducts] = useState<CartProduct[]>([]); // Store all products for prefill logic
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: "info" | "error" | "success";
    message: string;
  } | null>(null);
  const [loadingButtons, setLoadingButtons] = useState<Set<string>>(new Set());
  const [userStateData, setUserStateData] = useState<{
    stateName: string;
    stateCode: string;
  }>({ stateName: "", stateCode: "" });
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    formUrl: string;
    orderId: string;
    productId: number;
    productName: string;
    productCategoryName?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    stateName?: string;
    stateCode?: string;
    intakeFormId?: string;
    uniqueId?: string;
  }>({
    isOpen: false,
    formUrl: "",
    orderId: "",
    productId: 0,
    productName: "",
    productCategoryName: "",
    email: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
    stateName: "",
    stateCode: "",
    intakeFormId: "",
    uniqueId: "",
  });

  const fetchCheckInForms = async (showRefreshing = false) => {
    try {
      if (showRefreshing) {
        setIsRefreshing(true);
      }

      const userData = storage.getUserData();
      if (!userData?.email) {
        throw new Error("User data not found");
      }

      const response = await getUserCartProductsV2(userData.email);

      if (response.status === 1 && Array.isArray(response.product)) {
        // Extract state data from the first product (assuming all products have the same state)
        if (response.product.length > 0) {
          const firstProduct = response.product[0];
          setUserStateData({
            stateName: firstProduct.state_name || "",
            stateCode: firstProduct.state_code || "",
          });
        }

        // Store all products for prefill logic
        setAllProducts(response.product);

        // Filter products that need intake forms based on stage and form URL availability
        // Exclude refill orders (therapy_group === "CHECKIN") - those should be shown in Refills page
        const formsToComplete = response.product.filter((product) => {
          // Skip refill orders - they should be shown in Refills page
          if (product.therapy_group === "CHECKIN") {
            return false;
          }

          // If stage is RECORDED or NEW, show if form_url exists
          // if (product.stage === "RECORDED" || product.stage === "NEW") {
          //   return !!product.form_url;
          // }
          // If stage is not RECORDED or NEW, show if form_url_new exists and is not null
          if (
            product.stage &&
            product.stage !== "RECORDED" &&
            product.stage !== "NEW"
          ) {
            return !!product.form_url_new;
          }
          // Fallback: if no stage is set, use old logic (is_sub === 0) for backward compatibility
          return product.is_sub === 0;
        });

        setProducts(formsToComplete);
      } else {
        setAllProducts([]);
        setProducts([]);
      }
      setError(null);
    } catch (err) {
      console.error("Failed to fetch check-in forms:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch forms");
    } finally {
      setIsLoading(false);
      if (showRefreshing) {
        setIsRefreshing(false);
      }
    }
  };

  useEffect(() => {
    fetchCheckInForms();
  }, []);

  // Function to get user web data for prefill
  const getUserWebData = async (orderId: string) => {
    try {
      console.log(`🌐 Getting user web data for order: ${orderId}`);
      console.log(
        `🔗 API URL: ${panelApi.nuviarxUrl("get_user_web_data")}`
      );
      console.log(`📤 Request body:`, { order_id: orderId });

      let response = await fetch(
        panelApi.nuviarxUrl("get_user_web_data"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            order_id: orderId,
          }),
        }
      );

      // If the first API call fails, try alternative endpoint
      if (!response.ok) {
        console.log("🔄 First API failed, trying alternative endpoint...");
        console.log(
          `🔗 Alternative API URL: ${panelApi.nuviarxUrl("get_user_web_data.php")}`
        );

        response = await fetch(
          panelApi.nuviarxUrl("get_user_web_data.php"),
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              order_id: orderId,
            }),
          }
        );
      }

      console.log(`📊 Response status: ${response.status}`);
      console.log(`✅ Response ok: ${response.ok}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ HTTP error! status: ${response.status}`);
        console.error(`❌ Error response text:`, errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(`📋 User web data response for order ${orderId}:`, data);
      console.log(`🔍 Submission ID in response:`, data.submission_id);
      console.log(`📊 Full response structure:`, JSON.stringify(data, null, 2));

      return data;
    } catch (error) {
      console.error(
        `❌ Failed to get user web data for order ${orderId}:`,
        error
      );
      console.error(`❌ Error details:`, error);
      return null;
    }
  };

  // Function to get prefill data from the jotform manager API
  const getPrefillData = async (
    completedFormId: string,
    selectedFormId: string,
    completedOrderId: string
  ) => {
    try {
      console.log("Getting prefill data with params:", {
        completedFormId,
        selectedFormId,
        completedOrderId,
      });

      // First get the submission_id from user web data
      const webData = await getUserWebData(completedOrderId);
      if (!webData || !webData.submission_id) {
        console.log("❌ No submission_id found in web data");
        console.log("🔄 Trying alternative approaches...");

        // Try alternative: use order_id as submission_id (sometimes they're the same)
        console.log("🔄 Attempting with order_id as submission_id");
        const submissionId = completedOrderId;
        console.log("📋 Using order_id as submission_id:", submissionId);

        // Call the prefill API with order_id as submission_id
        const prefillUrl = `${panelApi.raviapisUrl("pharmazee_jotform_manager1.php")}?form1_id=${completedFormId}&form2_id=${selectedFormId}&submission_id=${submissionId}`;
        console.log("🔗 Calling prefill API (fallback):", prefillUrl);

        const response = await fetch(prefillUrl);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("🎯 Prefill API response (fallback):", data);
        return data;
      }

      const submissionId = webData.submission_id;
      console.log("✅ Using submission_id from web data:", submissionId);

      // Call the prefill API
      const prefillUrl = `${panelApi.raviapisUrl("pharmazee_jotform_manager1.php")}?form1_id=${completedFormId}&form2_id=${selectedFormId}&submission_id=${submissionId}`;
      console.log("Calling prefill API:", prefillUrl);

      const response = await fetch(prefillUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("🎯 Prefill API response:", data);
      console.log("🔗 Prefill URL in response:", data.prefill_url);
      console.log(
        "📊 Full prefill response structure:",
        JSON.stringify(data, null, 2)
      );
      return data;
    } catch (error) {
      console.error("Failed to get prefill data:", error);
      return null;
    }
  };

  // New function to get intake data from the new API
  const getOrderIntakeData = async (
    orderId: string
  ): Promise<OrderIntakeData | null> => {
    try {
      console.log(`Calling intake API for order: ${orderId}`);
      console.log(`API URL: ${buildOrderOpTestUrl(orderId)}`);

      const email = storage.getUserData()?.email ?? "";
      const loginToken = storage.getLoginToken();
      const url = new URL(buildOrderOpTestUrl(orderId));
      url.searchParams.set("email", email);

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: loginToken ? { Authorization: loginToken } : undefined,
      });

      console.log(`API Response status: ${response.status}`);
      console.log(`API Response ok: ${response.ok}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          `HTTP error! status: ${response.status}, response: ${errorText}`
        );
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ApiResponse = await response.json();
      console.log(`Intake API response for order ${orderId}:`, data);

      if (data.status === "success") {
        // Check if the message indicates order not found
        if (
          data.message &&
          data.message.toLowerCase().includes("can't find order")
        ) {
          console.log(`Order ${orderId} not ready yet: ${data.message}`);
          throw new Error("ORDER_NOT_READY");
        }

        // Check if intake_id is null
        if (data.data && data.data.intake_form_id === null) {
          console.log(
            `Intake not found for order ${orderId}: intake_form_id is null`
          );
          throw new Error("INTAKE_NOT_FOUND");
        }

        console.log(`Successfully got intake data for order ${orderId}`);
        return data.data;
      } else {
        console.error(
          `API returned error status: ${data.status}, message: ${data.message}`
        );
        throw new Error(data.message || "Failed to fetch intake data");
      }
    } catch (error) {
      console.error(`Failed to get intake data for order ${orderId}:`, error);
      console.error(`Error details:`, error);
      return null;
    }
  };

  // Helper functions for managing button loading state
  const setButtonLoading = (orderId: string, loading: boolean) => {
    setLoadingButtons((prev) => {
      const newSet = new Set(prev);
      if (loading) {
        newSet.add(orderId);
      } else {
        newSet.delete(orderId);
      }
      return newSet;
    });
  };

  const isButtonLoading = (orderId: string) => {
    return loadingButtons.has(orderId);
  };

  // Helper function to check if button should be disabled
  const isFormButtonDisabled = (product: CartProduct) => {
    // If stage is not RECORDED or NEW and form_url_new is null, disable the button
    if (
      product.stage !== "RECORDED" &&
      product.stage !== "NEW" &&
      !product.form_url_new
    ) {
      return true;
    }
    return false;
  };

  // Helper function to check if it's a check-in (form_url_new exists and therapy_group is CHECKIN)
  const isCheckIn = (product: CartProduct) => {
    return !!product.form_url_new && product.therapy_group === "CHECKIN";
  };

  const formatOrderDate = (time?: string) => {
    if (!time) return "";
    try {
      const d = new Date(time);
      return isNaN(d.getTime()) ? "" : format(d, "MMM d, yyyy");
    } catch {
      return "";
    }
  };

  const handleFormClick = async (product: CartProduct) => {
    // Set button loading state
    setButtonLoading(product.order_id, true);

    try {
      console.log("handleFormClick called with product:", product);
      console.log("Product order_id:", product.order_id);
      console.log("Product stage:", product.stage);

      const userData = storage.getUserData();
      if (!userData?.userId) {
        throw new Error("User data not found");
      }

      console.log("User data:", userData);

      // Determine which form URL to use based on stage
      let baseFormUrl: string | null = null;

      // Continuation: msg22 must contain continuation_stamp (same format, dynamic value). If continuation_date_utc null → need intake, use form_url_new
      const continuationStampTrimmed = product.continuation_stamp ? String(product.continuation_stamp).trim() : "";
      const msg22ContainsContinuationStamp = !!(product.msg22 && continuationStampTrimmed && String(product.msg22).includes(continuationStampTrimmed));
      const continuationDateIsNull =
        product.continuation_date_utc == null || String(product.continuation_date_utc ?? "").trim() === "";
      const needsContinuationIntake = msg22ContainsContinuationStamp && continuationDateIsNull;

      if (needsContinuationIntake && product.form_url_new?.trim()) {
        baseFormUrl = product.form_url_new.trim();
        console.log("✅ Continuation (continuation_date_utc null) - Using form_url_new for intake:", baseFormUrl);
      } else if (product.stage === "RECORDED" || product.stage === "NEW") {
        // Use form_url when stage is RECORDED or NEW
        baseFormUrl = product.form_url || null;
        console.log(
          `✅ Stage is ${product.stage} - Using form_url:`,
          baseFormUrl
        );
      } else {
        // Use form_url_new when stage is not RECORDED or NEW
        baseFormUrl = product.form_url_new || null;
        console.log(
          "✅ Stage is not RECORDED or NEW - Using form_url_new:",
          baseFormUrl
        );

        // If form_url_new is null, show message and return
        if (!baseFormUrl) {
          console.log("❌ form_url_new is null - Cannot open form");
          setNotification({
            type: "info",
            message:
              "Please wait for the next check-in. Your form will be available soon.",
          });
          setTimeout(() => setNotification(null), 8000);
          return;
        }
      }

      if (!baseFormUrl) {
        throw new Error("Form URL not available");
      }

      // Call the new API to get intake_form_id and unique_id (for other purposes)
      let intakeData: OrderIntakeData | null = null;
      try {
        intakeData = await getOrderIntakeData(product.order_id);
      } catch (error) {
        console.warn(
          "Failed to get intake data, continuing with form URL from product:",
          error
        );
        // Continue even if intake data fails, we have the form URL
      }

      // Check if form_url is the onboarding URL - redirect with parameters instead of modal
      const onboardingBase = ONBOARDING_BASE_URL.replace(/\/$/, "");
      const onboardingUrlPattern = new RegExp(
        `^${onboardingBase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/?$`,
        "i",
      );
      const isOnboardingUrl =
        baseFormUrl && onboardingUrlPattern.test(baseFormUrl);

      if (isOnboardingUrl) {
        console.log(
          "🔄 Form URL is onboarding URL - redirecting with parameters instead of modal"
        );

        // Build redirect URL with all required parameters
        // Use product data directly from API response (available in v3 API)
        const baseUrl = ONBOARDING_BASE_URL;
        const params = new URLSearchParams();

        params.append("order_id", product.order_id);
        params.append("unique_id", intakeData?.unique_id || "null");
        params.append("op", "intake");

        // Use product data first, then fallback to intakeData, then userData
        params.append(
          "fullName[0]",
          product.first_name ||
          intakeData?.first_name ||
          userData.firstName ||
          ""
        );
        params.append(
          "fullName[1]",
          product.last_name || intakeData?.last_name || userData.lastName || ""
        );
        params.append(
          "email",
          product.email || intakeData?.email || userData.email || ""
        );
        params.append(
          "phone",
          product.phone || intakeData?.phone || userData.phoneNumber || ""
        );

        // Format state as "StateName (ST)" - use product data first
        let stateDisplay = "";
        const stateName =
          product.state_name ||
          intakeData?.state ||
          userStateData.stateName ||
          "";
        const stateCode = product.state_code || userStateData.stateCode || "";

        if (stateName && stateCode) {
          stateDisplay = `${stateName} (${stateCode})`;
        } else if (stateName) {
          stateDisplay = stateName;
        }
        params.append("usState", stateDisplay);

        // Address fields - use intakeData if available, otherwise empty
        params.append("address[city]", intakeData?.city || "");
        params.append("address[postal]", intakeData?.zip || "");
        params.append("address[addr_line1]", intakeData?.address || "");

        // Add medication parameter based on product name for Weight Loss products
        const productName = product.product_name || "";
        if (productName.toLowerCase().includes("semaglutide")) {
          params.append("med", "S");
        } else if (productName.toLowerCase().includes("tirzepatide")) {
          params.append("med", "T");
        }

        const redirectUrl = `${baseUrl}?${params.toString()}`;
        console.log("🔗 Redirect URL:", redirectUrl);
        console.log("📋 Product data used:", {
          first_name: product.first_name,
          last_name: product.last_name,
          email: product.email,
          phone: product.phone,
          state_name: product.state_name,
          state_code: product.state_code,
        });

        // Open the onboarding URL. On mobile Safari, doing this in the same tab avoids pop-up blocking.
        if (typeof window !== "undefined" && typeof navigator !== "undefined") {
          const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
          if (isIOS) {
            window.location.href = redirectUrl;
          } else {
            window.open(redirectUrl, "_blank", "noopener,noreferrer");
          }
        }
        return; // Exit early, don't open modal
      }

      // Check for completed orders to enable prefill functionality
      let prefillData = null;
      // Find completed orders (stage === "RECORDED" or "NEW" means they've completed their intake)
      const completedProducts = allProducts.filter(
        (p) => p.stage === "RECORDED" || p.stage === "NEW"
      );

      if (completedProducts.length > 0 && intakeData) {
        console.log(
          "🎯 Found completed orders for prefill:",
          completedProducts
        );

        // Use the first completed order for prefill
        const firstCompletedProduct = completedProducts[0];
        console.log(
          "📋 Using first completed order for prefill:",
          firstCompletedProduct.order_id
        );

        try {
          // Get the completed order's intake data
          console.log(
            `🔍 Getting intake data for completed order: ${firstCompletedProduct.order_id}`
          );
          const completedIntakeData = await getOrderIntakeData(
            firstCompletedProduct.order_id
          );

          console.log("✅ Completed order intake data:", completedIntakeData);
          console.log("✅ Current order intake data:", intakeData);

          if (completedIntakeData && intakeData) {
            console.log("🚀 Getting prefill data with:");
            console.log(
              "   - Completed form ID:",
              completedIntakeData.intake_form_id
            );
            console.log("   - Current form ID:", intakeData.intake_form_id);
            console.log(
              "   - Using COMPLETED order ID for web data:",
              firstCompletedProduct.order_id
            );
            console.log("   - Current pending order ID:", product.order_id);

            prefillData = await getPrefillData(
              completedIntakeData.intake_form_id, // completed form ID
              intakeData.intake_form_id, // current form ID
              firstCompletedProduct.order_id // COMPLETED order ID for web data
            );
          } else {
            console.error("❌ Missing intake data:");
            console.log("   - Completed intake data:", completedIntakeData);
            console.log("   - Current intake data:", intakeData);
          }
        } catch (error) {
          console.error("❌ Failed to get prefill data:", error);
          // Continue without prefill if it fails
        }
      } else {
        console.log("ℹ️ No completed orders found - no prefill available");
      }

      // Determine which form URL to use - prefill URL or base form URL
      let finalFormUrl = baseFormUrl;

      if (prefillData && prefillData.prefill_url && intakeData) {
        console.log(
          "✅ PREFILL AVAILABLE - Using prefill URL:",
          prefillData.prefill_url
        );

        // Replace the old order_id in prefill URL with current order_id
        let updatedPrefillUrl = prefillData.prefill_url;

        // Find and replace order_id parameter in the URL
        const orderIdRegex = /order_id=\d+/;
        if (orderIdRegex.test(updatedPrefillUrl)) {
          const oldOrderIdMatch = updatedPrefillUrl.match(orderIdRegex);
          console.log("🔄 Replacing order_id in prefill URL:");
          console.log("   - Found old order_id:", oldOrderIdMatch?.[0]);
          console.log("   - New order_id:", `order_id=${product.order_id}`);

          updatedPrefillUrl = updatedPrefillUrl.replace(
            orderIdRegex,
            `order_id=${product.order_id}`
          );
          console.log("   - Updated prefill URL:", updatedPrefillUrl);
        }

        // Detailed analysis of the prefill URL
        console.log("🔍 PREFILL URL ANALYSIS:");
        console.log("   - Original prefill_url:", prefillData.prefill_url);
        console.log("   - Updated prefill_url:", updatedPrefillUrl);
        console.log("   - URL length:", updatedPrefillUrl.length);

        finalFormUrl = updatedPrefillUrl;
        console.log("📋 Prefill data received:", prefillData);
      } else {
        console.log("❌ NO PREFILL - Using base form URL:", baseFormUrl);
        console.log("🔍 Prefill data check:", {
          prefillDataExists: !!prefillData,
          hasPrefillUrl: prefillData?.prefill_url,
          prefillData: prefillData,
        });
      }

      // Use user data from storage and state data from cart products API
      // Use intake_form_id and unique_id from the new API if available, otherwise use form_id from product
      const modalData = {
        isOpen: true,
        formUrl: finalFormUrl,
        orderId: product.order_id,
        productId: product.product_id,
        productName: product.product_name,
        productCategoryName: product.product_category_name,
        email: userData.email || "",
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        phoneNumber: userData.phoneNumber || "",
        stateName: userStateData.stateName,
        stateCode: userStateData.stateCode,
        intakeFormId:
          intakeData?.intake_form_id ||
          product.form_id ||
          product.form_id_new ||
          "",
        uniqueId: intakeData?.unique_id || "",
      };

      console.log("Using intake data from new API:", intakeData);
      console.log("Final form URL:", finalFormUrl);
      console.log("Modal data being set:", modalData);
      setModalState(modalData);
    } catch (error) {
      console.error("Failed to open form:", error);

      // Check if it's the specific "order not ready" error
      if (error instanceof Error && error.message === "ORDER_NOT_READY") {
        setNotification({
          type: "info",
          message:
            "Your order is being processed. Please wait 5-10 minutes and try again.",
        });
        setTimeout(() => setNotification(null), 8000);
      } else if (
        error instanceof Error &&
        error.message === "INTAKE_NOT_FOUND"
      ) {
        setNotification({
          type: "info",
          message: "Intake not found, please wait some time and try again.",
        });
        setTimeout(() => setNotification(null), 8000);
      } else {
        setNotification({
          type: "error",
          message: "Unable to load form. Please try after some time.",
        });
        setTimeout(() => setNotification(null), 5000);
      }
    } finally {
      // Always clear loading state
      setButtonLoading(product.order_id, false);
    }
  };

  const closeModal = async () => {
    setModalState({
      isOpen: false,
      formUrl: "",
      orderId: "",
      productId: 0,
      productName: "",
      productCategoryName: "",
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      stateName: "",
      stateCode: "",
      intakeFormId: "",
      uniqueId: "",
    });

    // Refresh the forms data after closing modal
    await fetchCheckInForms(true);

    // Refresh CartProducts component
    if (onFormCompleted) {
      await onFormCompleted();
    }
  };

  const handleFormCompleted = async () => {
    console.log("Form completed, refreshing data...");
    await fetchCheckInForms(true);

    // Refresh CartProducts component
    if (onFormCompleted) {
      await onFormCompleted();
    }
  };

  const handleManualRefresh = () => {
    fetchCheckInForms(true);
  };

  if (isLoading) {
    return <CartProductSkeleton />;
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-4 sm:p-8">
        <div className="text-center max-w-md mx-auto">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-red-500" />
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
            Something went wrong
          </h3>
          <p className="text-gray-600 text-xs sm:text-sm mb-4 sm:mb-6 px-2">
            {error}
          </p>
          <Button
            onClick={() => {
              setError(null);
              setIsLoading(true);
              fetchCheckInForms();
            }}
            className="bg-red-500 hover:bg-red-600 text-white px-4 sm:px-6 py-2 text-sm sm:text-base"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <section
        id="action-required"
        className="mb-8 scroll-mt-4"
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-900/90 mb-4">
          Action Required
        </h2>
        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6 md:p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <Check className="w-6 h-6 text-gray-900" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            You're all set
          </h3>
          <p className="text-gray-600 text-sm mb-6 max-w-sm mx-auto">
            No actions needed right now. Continue below to see your orders.
          </p>
          {onContinueToDashboard && (
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                navigate("/orders");
              }}
              className="bg-primary hover:bg-primary-700 text-white font-semibold px-6"
            >
              View Orders
              <ArrowRight className="w-5 h-5 ml-2 inline-block" />
            </Button>
          )}
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-2 right-2 left-2 sm:left-auto sm:top-4 sm:right-4 z-50 max-w-md sm:max-w-md mx-auto sm:mx-0 p-3 sm:p-4 rounded-lg shadow-lg border-l-4 ${notification.type === "info"
            ? "bg-gray-50 border-gray-400 text-gray-800"
            : notification.type === "success"
              ? "bg-green-50 border-green-400 text-green-800"
              : "bg-red-50 border-red-400 text-red-800"
            }`}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0">
              {notification.type === "info" && (
                <svg
                  className="w-5 h-5 text-gray-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
              {notification.type === "success" && (
                <svg
                  className="w-5 h-5 text-green-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
              {notification.type === "error" && (
                <svg
                  className="w-5 h-5 text-red-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium">{notification.message}</p>
            </div>
            <div className="ml-4 flex-shrink-0">
              <button
                onClick={() => setNotification(null)}
                className={`inline-flex ${notification.type === "info"
                  ? "text-gray-500 hover:text-gray-700"
                  : notification.type === "success"
                    ? "text-green-400 hover:text-green-600"
                    : "text-red-400 hover:text-red-600"
                  }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Section: ACTION REQUIRED – YOUR ORDER style */}
      <div id="action-required" className="scroll-mt-4">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-900/90">
            Action Required
          </h2>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              variant="secondary"
              size="sm"
              className="text-gray-600 hover:text-gray-800 text-xs"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 sm:mr-1 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">
                {isRefreshing ? "Updating..." : "Refresh"}
              </span>
            </Button>
            <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1 text-amber-700 text-xs font-medium">
              <Clock className="w-3.5 h-3.5" />
              {products.length} pending
            </span>
          </div>
        </div>

        <div className="space-y-5">
          {products.map((product) => (
            <div
              key={`${product.order_id}-${product.product_id}`}
              className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden"
            >
              {/* Order summary row: icon, product, order # · date, status pill */}
              <div className="p-5 flex flex-wrap items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-100 border border-gray-200/80 flex items-center justify-center shrink-0">
                  <Package className="w-6 h-6 text-gray-900" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 text-base">
                    {product.product_name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Order #{product.order_id}
                    {product.time && (
                      <> · {formatOrderDate(product.time)}</>
                    )}
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1.5 shrink-0">
                  {isCheckIn(product) ? "Check-in Required" : "Under Review"}
                </span>
              </div>

              {/* Timeline: Order placed, Doctor reviewing, Prescription & shipping */}
              <div className="px-5 pb-4">
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                    <div className="w-0.5 flex-1 min-h-[20px] bg-amber-200/80 my-0.5" />
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                      <Stethoscope className="w-4 h-4 text-gray-900" />
                    </div>
                    <div className="w-0.5 flex-1 min-h-[20px] bg-gray-200 my-0.5" />
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-gray-500" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5 space-y-5">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        Order placed
                      </p>
                      {product.time && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatOrderDate(product.time)}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        Doctor reviewing your case
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Usually takes 1-3 business days
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-400 text-sm">
                        Prescription & shipping
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        After doctor approval
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action buttons: View Details, Message Team, Complete Medical Intake */}
              <div className="px-5 pb-5 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(`/orders/${product.order_id}`)}
                  className="border-gray-200 text-gray-800 hover:bg-gray-50 hover:border-gray-300"
                >
                  <Package className="w-4 h-4 mr-1.5" />
                  View Details
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate("/chat")}
                  className="border-gray-200 text-gray-800 hover:bg-gray-50 hover:border-gray-300"
                >
                  <MessageSquare className="w-4 h-4 mr-1.5" />
                  Message Team
                </Button>
                {isFormButtonDisabled(product) ? (
                  <Button
                    disabled
                    size="sm"
                    className="bg-gray-200 text-gray-500 cursor-not-allowed"
                  >
                    {isCheckIn(product) ? "Refill my medication" : "Complete Medical Intake"}
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => handleFormClick(product)}
                    disabled={isButtonLoading(product.order_id)}
                    className="bg-primary hover:bg-primary-700 text-white"
                  >
                    {isButtonLoading(product.order_id) ? (
                      <>
                        <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-1.5" />
                        Loading...
                      </>
                    ) : (
                      <>
                        {isCheckIn(product) ? "Refill my medication" : "Complete Medical Intake"}
                        <ArrowRight className="w-4 h-4 ml-1.5" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Info Card */}
        <div className="mt-4 sm:mt-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 p-4 sm:p-5">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">
                Why do I need to complete these forms?
              </h4>
              <p className="text-gray-700 text-xs sm:text-sm leading-relaxed">
                These medical intakes help our medical team ensure your treatment
                is safe and effective. Your responses are kept confidential and
                help us provide the best possible care.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <FormModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        formUrl={modalState.formUrl}
        orderId={modalState.orderId}
        productId={modalState.productId}
        productName={modalState.productName}
        productCategoryName={modalState.productCategoryName}
        onFormCompleted={handleFormCompleted}
        email={modalState.email}
        firstName={modalState.firstName}
        lastName={modalState.lastName}
        phoneNumber={modalState.phoneNumber}
        stateName={modalState.stateName}
        stateCode={modalState.stateCode}
        intakeFormId={modalState.intakeFormId}
        uniqueId={modalState.uniqueId}
      />
    </>
  );
}
