import axios from "axios";
import type {
  OrderDetailsResponse,
  OrdersResponse,
  OrderOpTestResponse,
  OrderTimelineResponse,
  PrescriptionByDoctorResponse,
} from "../../types/orders";
import { api, api2, mdIntegrationsApi } from "./config";
import { FIT50MD_API_BASE } from "./panelApi";
import { storage } from "../../utils/storage";

export const getUserOrders = async (
  userId: number,
  email: string,
): Promise<OrdersResponse> => {
  try {
    const response = await api.post("/get_user_conform_cart_product", {
      user_id: userId,
      email,
    });

    // Save the product category if available in the first order
    if (
      response.data.status === 1 &&
      response.data.product?.[0]?.product_category_name
    ) {
      storage.setProductCategory(
        response.data.product[0].product_category_name,
      );
    }

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const getOrderDetails = async (
  orderId: string,
): Promise<OrderDetailsResponse> => {
  try {
    const email = storage.getUserData()?.email ?? "";
    const response = await api.post("/get_user_cart_product_details", {
      order_id: orderId,
      email,
    });

    // Update product category if available
    if (
      response.data.status === 1 &&
      response.data.product?.[0]?.product_category_name
    ) {
      storage.setProductCategory(
        response.data.product[0].product_category_name,
      );
    }
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const getOrderTimeline = async (
  orderId: string,
): Promise<OrderTimelineResponse> => {
  try {
    const email = storage.getUserData()?.email ?? "";
    const loginToken = storage.getLoginToken();

    type RawOrderTimelineResponse = {
      status: number;
      timeline: Array<{
        icon: string;
        title: string;
        date: string;
        description: string;
      }>;
    };

    const response = await api.post<RawOrderTimelineResponse>(
      "/get_order_timeline",
      {
        order_id: orderId,
        email,
      },
      {
        headers: loginToken ? { Authorization: loginToken } : undefined,
      },
    );

    const rawTimeline = response.data?.timeline;
    if (response.data?.status !== 1 || !Array.isArray(rawTimeline)) {
      return {
        status: "error",
        message: "Invalid timeline response",
        data: [],
      };
    }

    // Map backend timeline titles to the label set used by OrderTimeline UI.
    const titleToLabel: Record<string, string> = {
      "Order Received": "Order Posted",
      "Medical Intake Completed": "Intake Completed",
      "Sent to Provider for Review": "Order Sent to Doctor",
      "Prescription Approved": "Approval Of Prescription",
      "Order Shipped": "Order Shipped",
    };

    const trackingNumberRegex = /Tracking Number:\s*([A-Za-z0-9]+)/i;

    return {
      status: "success",
      message: "",
      data: rawTimeline.map((item) => {
        const label = titleToLabel[item.title] ?? item.title;

        const tracking =
          label === "Order Shipped"
            ? trackingNumberRegex.exec(item.description ?? "")
            : null;

        return {
          label,
          type: "order_timeline",
          subtype: label,
          title: item.title,
          time_stamp: item.date,
          data:
            label === "Order Shipped"
              ? {
                  tracking_number: tracking?.[1],
                  description: item.description,
                }
              : {
                  description: item.description,
                },
        };
      }),
    };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const callOrderOpTest = async (orderId: string): Promise<any> => {
  try {
    const email = storage.getUserData()?.email ?? "";
    const loginToken = storage.getLoginToken();

    const response = await api2.get(`/getOrderOpTest/238/${orderId}`, {
      params: { email },
      headers: loginToken ? { Authorization: loginToken } : undefined,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const getOrderOpTestData = async (
  orderId: string,
): Promise<OrderOpTestResponse> => {
  try {
    const email = storage.getUserData()?.email ?? "";
    const loginToken = storage.getLoginToken();

    const response = await api2.get<OrderOpTestResponse>(
      `/getOrderOpTest/238/${orderId}`,
      {
        params: { email },
        headers: loginToken ? { Authorization: loginToken } : undefined,
      },
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export interface UploadFileResponse {
  status: string;
  message: string;
  data?: any;
}

export const uploadFullBodyImage = async (
  orderId: string,
  file: File,
): Promise<UploadFileResponse> => {
  return uploadImageFile(orderId, file, "FULLBODY");
};

export const uploadIdImage = async (
  orderId: string,
  file: File,
): Promise<UploadFileResponse> => {
  return uploadImageFile(orderId, file, "ID");
};

export const uploadPrescriptionImage = async (
  orderId: string,
  file: File,
): Promise<UploadFileResponse> => {
  return uploadImageFile(orderId, file, "PRESCRIPTION");
};

export const uploadImageFile = async (
  orderId: string,
  file: File,
  uploadName: "FULLBODY" | "ID" | "PRESCRIPTION",
): Promise<UploadFileResponse> => {
  try {
    const email = storage.getUserData()?.email ?? "";
    const loginToken = storage.getLoginToken();

    if (!email) {
      throw new Error("User email not found");
    }
    if (!loginToken) {
      throw new Error("Login token not found");
    }

    // New upload API expects the raw file (multipart/form-data), not base64.
    const formData = new FormData();
    formData.append("user", "gokul");
    formData.append("upload_name", uploadName);
    formData.append("site_id", "238");
    formData.append("order_id", orderId);
    formData.append("email", email);
    formData.append("file", file, file.name);

    const response = await axios.post(
      // "https://lightgoldenrodyellow-okapi-586794.hostingersite.com/vigmd/api/uploadFile",
      `${FIT50MD_API_BASE.replace(/\/$/, "")}/uploadFile`,
      formData,
      {
        headers: {
          Authorization: loginToken, // backend expects raw login_token
        },
      },
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export interface IdentityRecheckRequest {
  user: string;
  debug: number;
  last4: string;
}

export interface IdentityRecheckResponse {
  status: string;
  message: string;
  data?: any;
}

export const submitIdentityRecheck = async (
  orderId: string,
  last4: string,
): Promise<IdentityRecheckResponse> => {
  try {
    const requestBody: IdentityRecheckRequest = {
      user: "phan-postman",
      debug: 0,
      last4: last4,
    };

    const response = await mdIntegrationsApi.post(
      `/order/${orderId}/identity-recheck-with-ssn`,
      requestBody,
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

/**
 * Fetch prescription content by doctor for an order.
 * API endpoint to be set later; currently returns mock template for UI.
 */
export const getPrescriptionByOrder = async (
  _orderId: string,
): Promise<PrescriptionByDoctorResponse> => {
  try {
    // TODO: Replace with actual API when endpoint is ready
    // const response = await whitelabelApi180.get(`/order/${orderId}/prescription-by-doctor`);
    // return response.data;

    const mockContent = `Hi [patient_name],\nI have approved your request for treatment for [prescriptions]. Below is more detailed information on your diagnosis and treatment.\n\n***For any billing/shipping/refill questions, please contact [customer_support_email].\n\n I have reviewed your medical intake and I have put together the following weight loss treatment plan for you below.  Please READ IT CAREFULLY and let me know if you do not think the benefits outweigh the risks.\n\nTaking a GLP-1 medication while taking steps toward maintaining a healthy diet and lifestyle can help you achieve your target weight.  I'm prescribing you the compounded Tirzepatide option as this is the most affordable for you.  There is an option for brand name GLP-1 medication. This typically costs more than $1,000 per month. That said, if you prefer the brand name, please let me know.\n\n**Please note: Your prescription has been sent to the pharmacy for processing and fulfillment and should ship out within 5 business days. You will receive a Fedex tracking notification when it ships. Please follow along with your package as Tirzepatide will need to be refrigerated once it arrives. \n\nYour medicine is dosed on a titration as follows:\nTirzepatide + B12 17mg/0.5mg per ml (4ml vial)\nInject 74 units (12.5 mg)  subcutaneously once weekly.\nWe recommend that you keep the vial in it's outer box in the fridge. This way you can refer to the dosing instructions, and so the medication doesn't accidentally get discarded.\n\nFor instructions on where/how to give yourself an injection:\nhttps://whitelabelmd.wistia.com/medias/oygwrfrygc \n\nPlease check in 2 weeks before the end of your treatment for your follow-up visit and refill. If you have questions or concerns about your refill, please email \n[customer_support_email]\n\n*Please remember the goal is NOT to be on the highest dose of medication.  The goal is to have appetite/craving suppression.  The check-in process will help determine if we need to increase to the next dose.\n\n*Please do not send any non-medical questions to me as I will not be able to answer them for you.  For questions regarding your account, billing, or shipping pick-up please contact [customer_support_email]\n\n*Please make sure to follow up with your primary care physician for routine screening including evaluation of your cholesterol levels, thyroid levels, and other routine lab testing.\n\n-Dr. \n[clinician_name]\n a board-certified physician who is licensed in \n[patient_state]\n\n\nBelow is more detailed information about Tirzepatide I would like you to review:\n\nRISKS:    -Medicines like Tirzepatide have caused thyroid tumors in lab mice. It is not yet known if Tirzepatide will cause thyroid tumors or medullary thyroid carcinoma (MTC) in people. No studies have confirmed a linkage between Tirzepatide and thyroid tumors in humans, but if you have a history of family thyroid cancer you may want to discuss taking Tirzepatide with your primary care doctor.\n**If any of the following occur while taking this medication, you should stop taking this medication and contact your \n[partner_name] physician AND your PCP immediately:\n-A mass in the neck\n-Persistent pain or difficulty with swallowing\n-Persistent hoarseness.  \n\nFemales of Reproductive Potential who are using oral hormonal contraceptives should switch to a non-oral contraceptive method, or add a barrier method for 4 weeks after initiation and for 4 weeks after each dose escalation.  This precaution is encouraged as the delay in gastrointestinal motility may effect the absorption of oral hormonal birth control.\n\nBENEFITS: -7% weight loss in the first 40 weeks of treatment during clinical trials, for an average weight loss of 13lbs after 40 weeks. Your weight loss can be higher if you exercise and reduce your caloric intake while on Tirzepatide. Users of Tirzepatides have experienced a weight loss of 35lb after remaining on treatment for 52 weeks, with weight loss sustained after 68 weeks. In addition, users of Tirzepatide have experienced a 7% reduction in A1C levels.\n\nWHO SHOULD NOT TAKE TIRZEPATIDE?\nPatients to whom the following apply are not eligible for Tirzepatide Treatment:\n- Eating Disorder\n- Gallbladder Disease (does not include gallbladder removal/cholecystectomy)\n- Drug Abuse\n- Alcohol Abuse\n- Recent Bariatric Surgery\n- Pancreatitis\n- Personal or family history of medullary Thyroid Cancer \n- Multiple endocrine neoplasia type 2 syndrome (MEN-2)\n- Currently Pregnant\n- Currently Breastfeeding\n- Planning to Become Pregnant\n- Retinopathy\n-History of severe GI disease (eg chrons, ulcerative colitis, gastroparesis)\n\nWHAT ARE THE COMMON SIDE EFFECTS OF TIRZEPATIDE?\n- Nausea is most common in customers beginning treatment with Tirzepatide. Other common side effects are abdominal pain, headaches, fatigue, constipation, diarrhea, intestinal blockage, dizziness, upset stomach, and heartburn. Please let us know if you are experiencing any adverse symptoms and call 911 or go to the emergency room if you feel like you are experiencing a medical emergency.\n\nWHEN SHOULD I STOP TAKING TIRZEPATIDE?\n- When beginning the program, you communicate your goal weight to [partner_name].  If you achieve your goal weight, your physician feels that you need to stop, or after 12 months, you should stop taking Tirzepatide. Maintaining healthy habits after completing the program is essential in preserving the weight loss you achieve.\n\nVitamin B12 (Cyanocobalamin)\nSupports red blood cell production, DNA synthesis, and nerve function. Helps prevent fatigue and boosts energy—especially helpful during periods of dieting or increased physical activity. Generally well tolerated. Mild side effects may include nausea, dizziness, or headache.\n\nB12 RISKS/BENEFITS:\n(BENEFITS) Vitamin B12, or Cyanocobalamin, is essential for energy production, neurological health, and red blood cell formation. It supports mood and cognitive function, helping you stay focused and mentally clear throughout your weight management journey. By maintaining adequate B12 levels, you can also help prevent nausea that can result from B12 deficiency. Though B12 doesn't directly counteract nausea from GLP-1 medications, it can reduce fatigue and support proper digestion, potentially minimizing discomfort.\n\n(RISKS) Do NOT take Vitamin B-12 if you or anyone in your family history has ever been diagnosed with Leber's Disease or Leber's Optic Neuropathy. Taking B-12 in this situation can cause permanent blindness. If this applies to you, do NOT take this medication. Instead, consult an eye specialist to determine what next steps to take.\n\nWe have prescribed for you a compounded medication that will be sent to [pharmacy] and will be delivered to your home.  We would like to remind you that, while compounded medications are common and often have benefits, they are not subject to FDA approval. You can find out more about compounded medications and their risks and benefits at: https://www.fda.gov/drugs/human-drug-compounding/compounding-and-fda-questions-and-answers  While you have the right to have your prescription sent to any US based pharmacy, because this is a compounded medication, it may not be able to be filled, and additional costs may be required.  Please contact support for any questions.\n\nWE ENCOURAGE YOU TO NOTIFY YOUR PRIMARY CARE DOCTOR ABOUT YOUR WEIGHT LOSS PROGRAM.`;

    return {
      status: 1,
      content: mockContent,
    };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};
