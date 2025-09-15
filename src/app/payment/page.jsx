"use client";

import React, { useState, useEffect } from "react";
import { Check, Copy, AlertCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";

const Payment = () => {
  // const upiId = "pahadiphere@kotak"; // Replace with your actual UPI ID
  // const [copied, setCopied] = useState(false);
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const error = searchParams.get('error');
    const reason = searchParams.get('reason');
    const state = searchParams.get('state');

    if (error) {
      let message = '';
      let icon = <AlertCircle className="w-5 h-5" />;
      let color = 'text-red-600';

      switch (error) {
        case 'payment_failed':
          message = `Payment failed. ${reason ? `Reason: ${reason}` : 'Please try again.'}`;
          icon = <XCircle className="w-5 h-5" />;
          break;
        case 'payment_cancelled':
          message = 'Payment was cancelled. You can try again anytime.';
          icon = <AlertCircle className="w-5 h-5" />;
          color = 'text-orange-600';
          break;
        case 'payment_declined':
          message = `Payment was declined. ${reason ? `Reason: ${reason}` : 'Please check your payment method and try again.'}`;
          icon = <XCircle className="w-5 h-5" />;
          break;
        case 'payment_pending':
          message = 'Payment is still pending. Please wait for confirmation.';
          icon = <Clock className="w-5 h-5" />;
          color = 'text-blue-600';
          break;
        case 'unknown_status':
          message = `Unknown payment status: ${state}. Please contact support.`;
          icon = <AlertTriangle className="w-5 h-5" />;
          break;
        case 'db_error':
          message = 'Payment was successful but there was an issue updating your account. Please contact support.';
          icon = <AlertTriangle className="w-5 h-5" />;
          break;
        case 'status_check_failed':
          message = 'Unable to verify payment status. Please contact support.';
          icon = <AlertTriangle className="w-5 h-5" />;
          break;
        case 'invalid_params':
          message = 'Invalid payment parameters. Please try again.';
          icon = <AlertCircle className="w-5 h-5" />;
          break;
        default:
          message = 'An error occurred during payment. Please try again.';
          icon = <AlertCircle className="w-5 h-5" />;
      }

      setErrorMessage({ message, icon, color });
    }
  }, [searchParams]);

  // const handleCopy = () => {
  //   navigator.clipboard.writeText(upiId);
  //   setCopied(true);
  //   setTimeout(() => setCopied(false), 1500);
  // };

  const handleRetry = () => {
    router.push('/home');
    setErrorMessage(null);
    // // Remove error parameters from URL
    // const url = new URL(window.location.href);
    // url.searchParams.delete('error');
    // url.searchParams.delete('reason');
    // url.searchParams.delete('state');
    // window.history.replaceState({}, '', url);
  };

  return (
    <div className="min-h-screen md:mt-[-4rem] flex items-center justify-center bg-gradient-to-br from-pink-50 to-rose-100 px-4">
      <div className="bg-white shadow-xl rounded-2xl max-w-md w-full p-6 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 text-pink-600">
          Payment Status
        </h1>

        {/* Error Message */}
        {errorMessage && (
          <div className={`mb-6 p-4 rounded-lg border ${errorMessage.color.replace('text-', 'border-')} bg-red-50`}>
            <div className="flex items-center justify-center mb-2">
              <span className={`${errorMessage.color} mr-2`}>
                {errorMessage.icon}
              </span>
              <span className={`font-medium ${errorMessage.color}`}>
                Payment Error
              </span>
            </div>
            <p className="text-sm text-gray-700 mb-3">{errorMessage.message}</p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition text-sm"
            >
              Go to Home
            </button>
          </div>
        )}

        {/* <p className="text-gray-600 mb-2">
          Please make a payment of <span className="font-semibold text-pink-500">₹999</span> using the QR code below.
        </p>
        <p className="text-gray-500 mb-6">Scan the QR or use the UPI ID</p>

        <div className="flex justify-center mb-6">
          <img
            src="/assets/QR.jpg"
            alt="UPI QR Code"
            className="rounded-lg shadow-md w-52 h-52"
          />
        </div> */}

        {/* <div className="flex items-center justify-center bg-gray-100 rounded-lg px-4 py-2 mb-4">
          <span className="text-sm sm:text-base font-medium text-gray-700">{upiId}</span>
          <button
            onClick={handleCopy}
            className="ml-3 text-pink-500 hover:text-pink-600 transition"
            title="Copy UPI ID"
          >
            {copied ? <Check size={20} /> : <Copy size={20} />}
          </button>
        </div> */}

        {/* <p className="text-xs text-gray-500 leading-relaxed">
          Please contact the administrator after the payment.<br />
          It may take up to <strong>24 hours</strong> to update your profile to premium.<br />
          To expedite the process, share your <strong>payment screenshot</strong> with the administrator.
        </p> */}
      </div>
    </div>
  );
};

export default Payment;
