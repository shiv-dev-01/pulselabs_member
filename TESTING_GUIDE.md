# Sentry & Hotjar Integration Testing Guide

This guide will help you test the Sentry and Hotjar integration to ensure both services are properly connected.

## Quick Test Steps

### 1. **Browser Console Test** (Easiest)

1. **Open your application** and log in
2. **Open Browser DevTools** (F12 or Right-click → Inspect)
3. **Go to Console tab**
4. **Check for identification logs:**
   - You should see: `"Sentry user identified: [your-email]"`
   - You should see: `"Hotjar user identified: [your-email]"`

### 2. **Test User Identification**

In the browser console, run:

```javascript
// Check if Hotjar is loaded
console.log('Hotjar loaded:', typeof window.hj !== 'undefined');
console.log('Hotjar Site ID:', window._hjSettings?.hjid);

// Check Sentry user context
// Note: You'll need to use the test component or check in Sentry dashboard
```

### 3. **Test Error Reporting**

#### Option A: Using the Test Component

1. Navigate to `/test-integration` (if you added the test route)
2. Click "Send Test Error to Sentry"
3. Check your Sentry dashboard for the error

#### Option B: Manual Console Test

In browser console, run:

```javascript
// This will trigger a test error
throw new Error('Test error for Sentry-Hotjar integration');
```

### 4. **Verify in Sentry Dashboard**

1. Go to [Sentry Dashboard](https://sentry.io)
2. Navigate to **Issues** → Find your test error
3. Click on the error to view details
4. **Check for Hotjar context:**
   - Look for a "hotjar" section in the event context
   - You should see:
     - `site_id`: Your Hotjar site ID
     - `session_url`: Link to Hotjar dashboard
   - Check **Tags** section for:
     - `hotjar_available: true`
     - `hotjar_site_id: [your-site-id]`
     - `user_email: [user-email]`

### 5. **Verify in Hotjar Dashboard**

1. Go to [Hotjar Dashboard](https://insights.hotjar.com)
2. Navigate to **Recordings** (Session Replays)
3. **Filter by User ID** using the email address you logged in with
4. You should see session replays with the user email as the identifier
5. Check that the session includes:
   - User email in the user identifier
   - Any custom attributes (orderID, userID, etc.)

### 6. **Test Logout**

1. Click logout in your application
2. Check browser console for:
   - `"Sentry user identity reset"`
   - `"Hotjar user identity reset"`
3. Verify in Sentry that user context is cleared
4. Verify in Hotjar that new sessions don't have user identification

## Detailed Testing Checklist

### ✅ User Identification Tests

- [ ] User is identified in Sentry after login
- [ ] User is identified in Hotjar after login
- [ ] Both services use the same user ID (email)
- [ ] User context includes all available data (firstName, lastName, etc.)
- [ ] Custom tags are set in Sentry (user_email, user_id, order_id, patient_id)

### ✅ Error Reporting Tests

- [ ] Errors sent to Sentry include Hotjar context
- [ ] Hotjar site ID is included in error context
- [ ] Hotjar session URL is included in error context
- [ ] Error tags include `hotjar_available: true`
- [ ] User email is present in error tags

### ✅ Session Replay Tests

- [ ] Hotjar records session replays
- [ ] Session replays show user email as identifier
- [ ] Custom attributes (orderID, userID) are visible in Hotjar
- [ ] Route changes are tracked in Hotjar

### ✅ Logout Tests

- [ ] User identity is cleared in Sentry on logout
- [ ] User identity is cleared in Hotjar on logout
- [ ] New sessions after logout don't have user identification

## Using the Test Component

If you've added the test component route (`/test-integration`), you can use it for comprehensive testing:

1. **Navigate to `/test-integration`** (make sure you're logged in)
2. **Click "Check Sentry Status"** - Verifies Sentry is initialized
3. **Click "Check Hotjar Status"** - Verifies Hotjar is loaded
4. **Click "Check User Context"** - Shows current Sentry user context
5. **Click "Test User Identification"** - Manually triggers identification
6. **Click "Send Test Error to Sentry"** - Sends a test error
7. **Click "Send Test Message to Sentry"** - Sends a test message
8. **Click "Reset User Identity"** - Clears user identity

## Troubleshooting

### Issue: "Hotjar is not loaded"

**Solution:**
- Check `index.html` for the Hotjar script
- Verify Hotjar Site ID is correct
- Check browser console for script loading errors

### Issue: "Sentry user context not found"

**Solution:**
- Make sure you're logged in
- Check that `useHotjarIdentify()` is being called (it's in Dashboard component)
- Wait a few seconds after login for identification to complete

### Issue: "No Hotjar context in Sentry errors"

**Solution:**
- Verify `beforeSend` hook is configured in `src/main.tsx`
- Check that Hotjar is loaded before errors occur
- Verify `enrichSentryEventWithHotjar` function is working

### Issue: "User not identified in Hotjar"

**Solution:**
- Check browser console for Hotjar identification logs
- Verify user email is available in storage
- Check that `window.hj` function is available
- Ensure Hotjar script is loaded before identification is called

## Expected Console Output

When everything is working correctly, you should see in the browser console:

```
Sentry user identified: user@example.com
Hotjar user identified: user@example.com {orderID: "123", userID: "456"}
Hotjar page change tracked: /dashboard
```

## Production Considerations

⚠️ **IMPORTANT:** Before deploying to production:

1. **Remove or restrict access** to the test component (`/test-integration` route)
2. **Remove console.log statements** if you added any for testing
3. **Verify error sampling** is appropriate for production
4. **Test with real user flows** to ensure integration works in production scenarios

## Additional Resources

- [Sentry Documentation](https://docs.sentry.io/)
- [Hotjar Documentation](https://help.hotjar.com/)
- Integration code: `src/utils/sentryHotjarIntegration.ts`
