/**
 * Test component for Sentry and Hotjar integration
 * This component provides buttons to test various aspects of the integration
 * 
 * IMPORTANT: Remove or restrict access to this component in production!
 */

import { useState } from 'react';
import * as Sentry from '@sentry/react';
import { identifyUserInBothServices, resetUserIdentity } from '../../utils/sentryHotjarIntegration';
import { storage } from '../../utils/storage';

export function SentryHotjarTest() {
    const [testResults, setTestResults] = useState<string[]>([]);

    const addResult = (message: string) => {
        setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    };

    const testUserIdentification = () => {
        try {
            const userData = storage.getUserData();
            if (!userData?.email) {
                addResult('❌ No user data found. Please log in first.');
                return;
            }

            identifyUserInBothServices(
                userData.email,
                userData.userId,
                undefined,
                {
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    phoneNumber: userData.phoneNumber,
                    patientId: userData.patientId,
                }
            );

            addResult('✅ User identified in both Sentry and Hotjar');
            addResult(`   Email: ${userData.email}`);
            addResult(`   User ID: ${userData.userId || 'N/A'}`);
        } catch (error) {
            addResult(`❌ Error identifying user: ${error}`);
        }
    };

    const testSentryError = () => {
        try {
            addResult('🧪 Testing Sentry error with Hotjar context...');
            Sentry.captureException(new Error('Test error from Sentry-Hotjar integration test'));
            addResult('✅ Test error sent to Sentry (check Sentry dashboard)');
        } catch (error) {
            addResult(`❌ Error sending test error: ${error}`);
        }
    };

    const testSentryMessage = () => {
        try {
            addResult('🧪 Testing Sentry message with Hotjar context...');
            Sentry.captureMessage('Test message from Sentry-Hotjar integration', 'info');
            addResult('✅ Test message sent to Sentry (check Sentry dashboard)');
        } catch (error) {
            addResult(`❌ Error sending test message: ${error}`);
        }
    };

    const testResetIdentity = () => {
        try {
            resetUserIdentity();
            addResult('✅ User identity reset in both Sentry and Hotjar');
        } catch (error) {
            addResult(`❌ Error resetting identity: ${error}`);
        }
    };

    const checkHotjarStatus = () => {
        if (typeof window !== 'undefined' && window.hj) {
            addResult('✅ Hotjar is loaded and available');
            if (window._hjSettings) {
                addResult(`   Hotjar Site ID: ${window._hjSettings.hjid}`);
            }
        } else {
            addResult('❌ Hotjar is not loaded. Check index.html for Hotjar script.');
        }
    };

    const checkSentryStatus = () => {
        try {
            const client = Sentry.getCurrentHub().getClient();
            if (client) {
                addResult('✅ Sentry is initialized');
                addResult(`   DSN: ${client.getDsn()?.host || 'N/A'}`);
            } else {
                addResult('❌ Sentry client not found');
            }
        } catch (error) {
            addResult(`❌ Error checking Sentry: ${error}`);
        }
    };

    const checkUserContext = () => {
        try {
            const user = Sentry.getCurrentHub().getScope()?.getUser();
            if (user) {
                addResult('✅ Sentry user context found:');
                addResult(`   ID: ${user.id || 'N/A'}`);
                addResult(`   Email: ${user.email || 'N/A'}`);
                addResult(`   Username: ${user.username || 'N/A'}`);
            } else {
                addResult('⚠️ No Sentry user context found. User may not be identified yet.');
            }
        } catch (error) {
            addResult(`❌ Error checking user context: ${error}`);
        }
    };

    const clearResults = () => {
        setTestResults([]);
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <h2 className="text-lg font-semibold text-yellow-800 mb-2">
                    ⚠️ Testing Component
                </h2>
                <p className="text-sm text-yellow-700">
                    This component is for testing purposes only. Remove or restrict access in production!
                </p>
            </div>

            <h1 className="text-2xl font-bold mb-6">Sentry & Hotjar Integration Test</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="space-y-2">
                    <h2 className="text-lg font-semibold">Status Checks</h2>
                    <button
                        onClick={checkSentryStatus}
                        className="w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-900 transition-colors"
                    >
                        Check Sentry Status
                    </button>
                    <button
                        onClick={checkHotjarStatus}
                        className="w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-900 transition-colors"
                    >
                        Check Hotjar Status
                    </button>
                    <button
                        onClick={checkUserContext}
                        className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                    >
                        Check User Context
                    </button>
                </div>

                <div className="space-y-2">
                    <h2 className="text-lg font-semibold">User Identification</h2>
                    <button
                        onClick={testUserIdentification}
                        className="w-full px-4 py-2 bg-gray-900 text-white rounded hover:bg-primary-700 transition-colors"
                    >
                        Test User Identification
                    </button>
                    <button
                        onClick={testResetIdentity}
                        className="w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
                    >
                        Reset User Identity
                    </button>
                </div>

                <div className="space-y-2">
                    <h2 className="text-lg font-semibold">Error Testing</h2>
                    <button
                        onClick={testSentryError}
                        className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                    >
                        Send Test Error to Sentry
                    </button>
                    <button
                        onClick={testSentryMessage}
                        className="w-full px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors"
                    >
                        Send Test Message to Sentry
                    </button>
                </div>

                <div className="space-y-2">
                    <h2 className="text-lg font-semibold">Actions</h2>
                    <button
                        onClick={clearResults}
                        className="w-full px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors"
                    >
                        Clear Results
                    </button>
                </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-3">Test Results</h2>
                <div className="space-y-1 max-h-96 overflow-y-auto">
                    {testResults.length === 0 ? (
                        <p className="text-gray-500 text-sm">No test results yet. Click a button above to start testing.</p>
                    ) : (
                        testResults.map((result, index) => (
                            <div key={index} className="text-sm font-mono bg-white p-2 rounded border border-gray-200">
                                {result}
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">How to Verify</h2>
                <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                    <li><strong>Sentry:</strong> Go to your Sentry dashboard and check for the test error/message. Look for Hotjar context in the event details.</li>
                    <li><strong>Hotjar:</strong> Go to your Hotjar dashboard and check session replays. Look for sessions with your user email.</li>
                    <li><strong>Browser Console:</strong> Open DevTools console to see identification logs.</li>
                </ul>
            </div>
        </div>
    );
}
