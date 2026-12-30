import { useState, useEffect } from 'react';
import api from '../api/axios';

const REQUIREMENTS = [
  'Sofa Set',
  'L-Shape Sofa',
  'Recliner',
  'Solid Wood Bed',
  'Dining Table Set',
  'Accent Chair',
  'Center Table',
  'Other',
];

export default function LeadPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [requirement, setRequirement] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Check if user has already submitted
    const hasSubmitted = localStorage.getItem('leadSubmitted');

    if (!hasSubmitted) {
      // Show popup after 3 seconds
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, []);

  // Validate Indian mobile number
  const validatePhone = (phone) => {
    return /^[6-9]\d{9}$/.test(phone);
  };

  // =====================================================
  // GOOGLE ADS CONVERSION TRACKING
  // =====================================================
  const fireGoogleAdsConversion = () => {
    if (typeof window.gtag !== 'function') {
      console.warn('Google Ads gtag is not loaded.');
      return;
    }

    window.gtag('event', 'conversion', {
      send_to: 'AW-18458259417/VDgCCOybmIUdENnfyuFE',
      value: 1.0,
      currency: 'INR'
    });

    console.log('Google Ads Lead Conversion Fired');
  };

  // =====================================================
  // FORM SUBMIT
  // =====================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Name validation
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    // Phone validation
    if (!phone.trim()) {
      setError('Please enter your phone number');
      return;
    }

    if (!validatePhone(phone)) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    // Requirement validation
    if (!requirement) {
      setError('Please select your requirement');
      return;
    }

    setLoading(true);

    try {
      // Send lead to backend
      await api.post('/leads', {
        name: name.trim(),
        phone: phone.trim(),
        requirement,
        source: 'popup'
      });

      // =================================================
      // IMPORTANT:
      // Backend/API successful = Lead successfully created
      // Now send conversion to Google Ads
      // =================================================
      fireGoogleAdsConversion();

      // Show success message
      setSuccess(true);

      // Remember submission
      localStorage.setItem('leadSubmitted', 'true');

      // Close popup after 2 seconds
      setTimeout(() => {
        setIsOpen(false);
      }, 2000);

    } catch (err) {
      console.error('Lead submission error:', err);

      setError(
        err.response?.data?.message ||
        'Failed to submit. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">

      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-5 sm:p-8 relative animate-slide-up max-h-[90dvh] overflow-y-auto">

        {/* Close Button */}
        {!success && (
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M6 18L18 6M6 6l12 12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        {!success ? (
          <>
            {/* Header */}
            <div className="text-center mb-6">

              <div className="w-16 h-16 bg-brand-terracotta/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-brand-terracotta"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h2 className="font-display text-2xl font-bold text-brand-charcoal mb-2">
                Welcome to Sofa Hi Sofa! 🛋️
              </h2>

              <p className="text-sm text-gray-600">
                Get exclusive offers & personalized furniture recommendations
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Your Name <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-terracotta focus:border-transparent transition-all text-sm"
                  disabled={loading}
                />
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Mobile Number <span className="text-red-500">*</span>
                </label>

                <input
                  type="tel"
                  id="phone"
                  value={phone}
                  onChange={(e) =>
                    setPhone(
                      e.target.value.replace(/\D/g, '').slice(0, 10)
                    )
                  }
                  placeholder="10-digit mobile number"
                  maxLength="10"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-terracotta focus:border-transparent transition-all text-sm"
                  disabled={loading}
                />
              </div>

              {/* Requirement */}
              <div>
                <label
                  htmlFor="popup-requirement"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Looking For <span className="text-red-500">*</span>
                </label>

                <select
                  id="popup-requirement"
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-terracotta focus:border-transparent transition-all text-sm bg-white"
                  disabled={loading}
                >
                  <option value="">Select requirement</option>
                  {REQUIREMENTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-terracotta hover:bg-brand-charcoal text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">

                    <svg
                      className="animate-spin h-5 w-5"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />

                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>

                    <span>Submitting...</span>
                  </span>
                ) : (
                  'Get Exclusive Offers'
                )}
              </button>

              <p className="text-xs text-center text-gray-500">
                By submitting, you agree to receive updates via WhatsApp & SMS
              </p>

            </form>
          </>
        ) : (

          /* Success Message */
          <div className="text-center py-8">

            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">

              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M5 13l4 4L19 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

            </div>

            <h3 className="font-display text-2xl font-bold text-brand-charcoal mb-2">
              Thank You! 🎉
            </h3>

            <p className="text-gray-600">
              We'll contact you shortly with exclusive offers
            </p>

          </div>
        )}

      </div>
    </div>
  );
}