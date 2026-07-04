public function handleWebhook(Request $request)
{
try {
$requestData = $request->all();
$jsonData = json_encode($requestData);

// \Log::info('Raw request data keys:', ['keys' => array_keys($requestData)]);

// Find the actual request data - it might be in different keys
$actualRequestData = null;
$pretty = '';

// Method 1: Check if 'request' key exists and decode it
if (isset($requestData['request']) && !empty($requestData['request'])) {
$actualRequestData = json_decode($requestData['request'], true);
if ($actualRequestData && isset($actualRequestData['pretty'])) {
$pretty = $actualRequestData['pretty'];
// \Log::info('Pretty found in request key');
}
}

// Method 2: Check if pretty is directly in the main request
if (empty($pretty) && isset($requestData['pretty'])) {
$pretty = $requestData['pretty'];
// \Log::info('Pretty found directly in requestData');
}

// Method 3: Search through all keys for JSON strings containing 'pretty'
if (empty($pretty)) {
foreach ($requestData as $key => $value) {
if (is_string($value)) {
$decoded = json_decode($value, true);
if ($decoded && isset($decoded['pretty'])) {
$pretty = $decoded['pretty'];
$actualRequestData = $decoded;
\Log::info('Pretty found in key: ' . $key);
break;
}
}
}
}

// Method 4: Search for 'pretty' in the raw JSON string
if (empty($pretty)) {
$jsonString = json_encode($requestData);
if (preg_match('/"pretty":"([^"]*(?:\\.[^"]*)*)"/', $jsonString, $prettyMatch)) {
$pretty = stripcslashes($prettyMatch[1]);
// \Log::info('Pretty found via regex search');
}
}


$submission_id = $requestData['submissionID'] ?? null;
$formId = $requestData['formID'] ?? null;
// Insert initial record
$id = DB::table('webhook')->insertGetId([
'webhook_data' => $jsonData,
'submission_id' => $submission_id,
'formId' => $formId,
'created_at' => now(),
'updated_at' => now(),
]);

$email = null;
$phone = null;
$fullName = null;
$orderIdFromPretty = null;
$productIdFromPretty = null;

if (!empty($pretty)) {
// Extract Email using your working pattern
if (preg_match('/What is your email address\?:([^\s,]+)/', $pretty, $emailMatch)) {
$email = trim($emailMatch[1]);
// \Log::info('Email extracted: ' . $email);
}

// Extract Phone Number using your working pattern
if (preg_match('/Please enter the best phone number.*?:\((\d{3})\)\s*(\d{3})-(\d{4})/', $pretty, $phoneMatch)) {
$phone = "({$phoneMatch[1]}) {$phoneMatch[2]}-{$phoneMatch[3]}";
// \Log::info('Phone extracted: ' . $phone);
} else {
// Try alternative pattern for phone
if (preg_match('/phone number[^:]*:\(([^)]+)\)\s*([^,\s]+)/', $pretty, $phoneMatch2)) {
$phone = "({$phoneMatch2[1]}) {$phoneMatch2[2]}";
// \Log::info('Phone extracted (alt pattern): ' . $phone);
}
}

// Extract Full Name using your working pattern
if (preg_match('/What is your full name\?:([^,]+)/', $pretty, $nameMatch)) {
$fullName = trim($nameMatch[1]);
// \Log::info('Full name extracted: ' . $fullName);
}

// Extract order_id from pretty string

if (!empty($pretty)) {
// Match pattern like: order_id:1288888
if (preg_match('/order_id:(\d+)/', $pretty, $orderIdMatch)) {
$orderIdFromPretty = $orderIdMatch[1];
// \Log::info('Order ID extracted: ' . $orderIdFromPretty);
}
}
if (!empty($pretty)) {
// Match pattern like: product_id:111
if (preg_match('/product_id:(\d+)/', $pretty, $orderIdMatch)) {
$productIdFromPretty = $orderIdMatch[1];
// \Log::info('Order ID extracted: ' . $orderIdFromPretty);
}
}
} else {
// \Log::error('Pretty data is still empty after all methods');
// \Log::info('Full request data for debugging:', ['full_data' => $requestData]);
}

// Clean extracted data
$email = $email ? filter_var(trim($email), FILTER_SANITIZE_EMAIL) : null;
$fullName = $fullName ? trim(strip_tags($fullName)) : null;
$phone = $phone ? trim(strip_tags($phone)) : null;

// Update the record with extracted data
$updateData = [
'email' => $email,
'phone' => $phone,
'full_name' => $fullName,
'order_id' => $orderIdFromPretty,
'product_id' => $productIdFromPretty,
// 'submission_id' => $submission_id,
// 'formId' => $formId,
'updated_at' => now(),
];

// \Log::info('Updating record with data:', $updateData);

$updateResult = DB::table('webhook')->where('id', $id)->update($updateData);

if ($updateResult) {
\Log::info('Record updated successfully');
} else {
\Log::error('Failed to update record');
}

// Verify the update
$updatedRecord = DB::table('webhook')->where('id', $id)->first();
// \Log::info('Final record state:', [
// 'id' => $updatedRecord->id,
// 'email' => $updatedRecord->email,
// 'phone' => $updatedRecord->phone,
// 'full_name' => $updatedRecord->full_name
// ]);

$orderId = $orderIdFromPretty;
$response = Http::post(
'https://panel.whitelabelmd.com/obuhealth_demo/api/get_user_cart_product_details',
['order_id' => $orderId]
);

$data = $response->json();


if (isset($data['product'][0])) {

$product = $data['product'][0];

// Get webhook rows
$webhooks = DB::table('webhook')
->where('order_id', $orderId)
->orderBy('created_at', 'asc')
->get();

$webhookCount = $webhooks->count();

$firstWebhook = $webhooks->first();

$recentWebhook = false;

if ($firstWebhook) {
$recentWebhook = Carbon::parse($firstWebhook->created_at)
->greaterThanOrEqualTo(now()->subDays(2));
}

// MAIN CONDITION
if ($product['bm'] == 'BM:6' && $webhookCount < 4 && !$recentWebhook) { $email=$product['email'];
    $response=Http::post('https://panel.whitelabelmd.com/obuhealth_demo/api/get_email_by_case_details', [ 'email'=> $email,
    'order_id' => $orderId
    ]);

    $data = $response->json();

    /*
    |--------------------------------------------------------------------------
    | Step 2: Get Last Prescription Title
    |--------------------------------------------------------------------------
    */
    $title = collect($data['prescriptions'] ?? [])->last()['title'] ?? null;

    /*
    |--------------------------------------------------------------------------
    | Step 3: Extract T1,T2,T3.. or S1,S2.. from title
    |--------------------------------------------------------------------------
    */
    $code = null;

    if ($title && preg_match('/\b(T[1-6]|S[1-6])\b/', $title, $matches)) {
    $code = $matches[0];
    }

    /*
    |--------------------------------------------------------------------------
    | Step 4: Map Code to Product ID
    |--------------------------------------------------------------------------
    */
    $productMap = [
    'T1' => 132,
    'T2' => 133,
    'T3' => 134,
    'T4' => 135,
    'T5' => 136,
    'T6' => 137,
    'S1' => 164,
    'S2' => 181,
    'S3' => 182,
    'S4' => 183,
    'S5' => 184,
    'S6' => 185,
    ];

    $new_product_id = $productMap[$code] ?? null;

    $payload = [
    "email" => $product['email'],
    "card_type" => 1,
    "card_no" => "",
    "ex_month" => "",
    "ex_year" => "",
    "cvv_no" => "",
    "card_holder_name" => $product['last_name'],
    "zip_code" => $product['shipping_postcode'],
    "state_code" => $product['state_code'],
    "first_name" => $product['last_name'],
    "last_name" => $product['last_name'],
    "product_id" => $new_product_id,
    "address" => $product['shipping_street_address'],
    "city_name" => $product['shipping_city'],
    "phone" => $product['customers_telephone'],
    "promo_codes" => "",
    "start_url" => "http://panel.whitelabelmd.com/obuhealth_demo/api/handlewebhook",
    "billingSameAsShipping" => "YES",
    "apple_pay_token" => "rebill_token",
    "parent_order" => $orderId,
    "AFFID" => "",
    "C1" => "",
    "C2" => "",
    "C3" => ""
    ];

    $rebillResponse = Http::post(
    'https://panel.whitelabelmd.com/obuhealth_demo/api/createOrder_test_parent_order_12month_rebill',
    $payload
    );

    $rebillData = $rebillResponse->json();

    DB::table('rebill_order')->insert([
    'order_id' => $orderId,
    // Ensure payload is stored as JSON string
    'payload' => $orderId,
    // 'payload' => is_array($payload) || is_object($payload) ? json_encode($payload, JSON_UNESCAPED_UNICODE) :
    $payload,
    'response_order_id' => null,
    'created_at' => now(),
    'updated_at' => now(),
    ]);
    }
    }


    return response()->json([
    'status' => 1,
    'message' => 'Success',
    'extracted_data' => [
    'email' => $email,
    'phone' => $phone,
    'full_name' => $fullName,
    // 'submission_id' => $submission_id,
    // 'formId' => $formId,
    'id' => $id
    ]
    ]);

    } catch (\Exception $e) {
    // \Log::error('Webhook processing failed: ' . $e->getMessage(), [
    // 'line' => $e->getLine(),
    // 'file' => $e->getFile(),
    // 'trace' => $e->getTraceAsString()
    // ]);

    return response()->json([
    'status' => 0,
    'message' => 'Error: ' . $e->getMessage(),
    'line' => $e->getLine(),

    'file' => $e->getFile(),
    'trace' => $e->getTraceAsString(),
    'request_data' => $request->all()
    ], 500);
    }
    }