import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiTruck } from 'react-icons/fi';
import { PRICING_TIERS } from '../../config/config';
import { useAuth } from '../../contexts/AuthContext';

const SignupPage = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [searchParams] = useSearchParams();
  // Promo codes lengthen the free trial (see api/promo.js). A link such as
  // /signup?promo=LOCAL30 fills the code in, so it can go on a flyer or QR code.
  const [promoCode, setPromoCode] = useState((searchParams.get('promo') || '').toUpperCase());
  const [promoDays, setPromoDays] = useState(null);
  const trialDays = promoDays || 14;
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: '',
    fullName: '',
    email: '',
    password: '',
    phone: '',
    selectedTier: 'starter'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleTierSelect = (tierId) => {
    setFormData({
      ...formData,
      selectedTier: tierId
    });
  };

  const checkPromo = async (code) => {
    const res = await fetch('/api/promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    return data.valid ? data.days : null;
  };

  const handleNextStep = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validation for each step
    if (step === 1) {
      if (!formData.companyName || !formData.fullName || !formData.email || !formData.password || !formData.phone) {
        setError('Please fill in all fields');
        return;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      // One free trial per phone number (see api/trial-phone.js).
      let phoneAvailable = true;
      try {
        const res = await fetch('/api/trial-phone', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: formData.phone }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error || 'Please enter a valid phone number.'); return; }
        phoneAvailable = data.available;
      } catch {
        setError('Could not check your phone number. Please try again.');
        return;
      }
      if (!phoneAvailable && !promoCode.trim()) {
        setError('This phone number has already been used for a free trial. Sign in to your existing account, or contact us if you think this is a mistake.');
        return;
      }
      if (promoCode.trim()) {
        try {
          const days = await checkPromo(promoCode.trim());
          if (!days) {
            setPromoDays(null);
            setError("That promo code isn't valid or has already been used. Check the spelling, or clear the box to continue with the standard 14-day trial.");
            return;
          }
          setPromoDays(days);
        } catch {
          setError('Could not check the promo code. Please try again.');
          return;
        }
      } else {
        setPromoDays(null);
      }
    }
    
    setStep(step + 1);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Add subscription data to formData - ALL NEW USERS GET STARTER PLAN BY DEFAULT
      const signupData = {
        ...formData,
        subscription: {
          plan: 'starter',
          techLimit: 5,
          jobLimit: null,
          status: 'active',
          stripeCustomerId: '',
          stripeSubscriptionId: '',
          createdAt: new Date().toISOString()
        }
      };
      
      // Create user with Firebase Auth and Firestore
      const cred = await signup(formData.email, formData.password, formData.fullName, formData.companyName, formData.phone);

      // Record this phone number's trial. A personal promo code applied
      // below still gives its free month even if the number was used before.
      try {
        await fetch('/api/trial-phone', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: formData.phone, idToken: await cred.user.getIdToken() }),
        });
      } catch (phoneErr) {
        console.error('Trial phone claim failed:', phoneErr);
      }

      // Apply the promo after the account exists. If it fails, the account
      // still works on the standard trial; say so rather than block signup.
      if (promoDays) {
        try {
          const idToken = await cred.user.getIdToken();
          const res = await fetch('/api/promo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: promoCode.trim(), idToken }),
          });
          if (!res.ok) throw new Error((await res.json()).error || 'Promo not applied');
        } catch (promoErr) {
          console.error('Promo apply failed:', promoErr);
          alert('Your account is ready, but the promo code could not be applied. Contact us and we will add it for you.');
        }
      }
      
      // After successful signup, redirect to onboarding
      navigate('/onboarding');
      
    } catch (err) {
      console.error('Signup error:', err);
      
      // Handle specific Firebase errors
      let errorMessage = 'Failed to create account. Please try again.';
      
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Try logging in instead.';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  const selectedTierInfo = PRICING_TIERS.find(t => t.id === formData.selectedTier);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center">
              <img src="/logo.png" alt="Cloud Dispatch Ops" className="h-8 w-8" />
              <FiTruck className="h-6 w-6 text-primary-600 ml-2" />
              <span className="ml-2 text-2xl font-bold text-gray-900">Cloud Dispatch Ops</span>
            </Link>
            <Link to="/" className="text-gray-600 hover:text-gray-900 flex items-center">
              <FiArrowLeft className="mr-2" />
              Back to Home
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl w-full">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-center">
              {[1, 2, 3].map((num) => (
                <React.Fragment key={num}>
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                    step >= num ? 'bg-primary-600 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {num}
                  </div>
                  {num < 3 && (
                    <div className={`h-1 w-20 ${
                      step > num ? 'bg-primary-600' : 'bg-gray-300'
                    }`} />
                  )}
                </React.Fragment>
              ))}
            </div>
            <div className="flex justify-between mt-2 px-4">
              <span className="text-sm text-gray-600">Your Info</span>
              <span className="text-sm text-gray-600">Choose Plan</span>
              <span className="text-sm text-gray-600">Confirm</span>
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white shadow-xl rounded-lg p-8">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
                {error}
              </div>
            )}

            {/* Step 1: Your Information */}
            {step === 1 && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Your Account</h2>
                <p className="text-gray-600 mb-8">Start your {trialDays}-day free trial. No credit card required.</p>
                
                <form onSubmit={handleNextStep} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"
                      placeholder="Acme HVAC Services"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"
                      placeholder="John Smith"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"
                      placeholder="john@acmehvac.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"
                      placeholder="At least 6 characters"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mobile Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      autoComplete="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"
                      placeholder="(555) 123-4567"
                    />
                    <p className="mt-1.5 text-xs text-gray-500">One free trial per phone number.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Promo Code (Optional)
                    </label>
                    <input
                      type="text"
                      name="promoCode"
                      value={promoCode}
                      onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setPromoDays(null); }}
                      autoCapitalize="characters"
                      autoComplete="off"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg uppercase tracking-wide focus:ring-2 focus:ring-primary-600 focus:border-transparent"
                      placeholder="Have a code? Enter it here"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition"
                  >
                    Continue to Plan Selection
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
                    Sign in
                  </Link>
                </p>
              </div>
            )}

            {/* Step 2: Choose Your Plan */}
            {step === 2 && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Plan</h2>
                <p className="text-gray-600 mb-8">Select based on your team size. You can upgrade or downgrade anytime.</p>

                <div className="space-y-4 mb-8">
                  {PRICING_TIERS.map((tier) => (
                    <div
                      key={tier.id}
                      onClick={() => handleTierSelect(tier.id)}
                      className={`border-2 rounded-lg p-6 cursor-pointer transition ${
                        formData.selectedTier === tier.id
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center">
                            <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${
                              formData.selectedTier === tier.id
                                ? 'border-primary-600 bg-primary-600'
                                : 'border-gray-300'
                            }`}>
                              {formData.selectedTier === tier.id && (
                                <div className="w-2 h-2 bg-white rounded-full" />
                              )}
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">{tier.name}</h3>
                              <p className="text-sm text-gray-600">{tier.techRange}</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-gray-900">
                            ${tier.price}
                          </div>
                          <div className="text-sm text-gray-600">/month</div>
                        </div>
                      </div>
                      {tier.popular && (
                        <div className="mt-2">
                          <span className="inline-block bg-primary-600 text-white text-xs px-3 py-1 rounded-full">
                            Most Popular
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex space-x-4">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleNextStep}
                    className="flex-1 bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Payment Information */}
            {step === 3 && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Start Your Free Trial</h2>
                <p className="text-gray-600 mb-8">
                  Your {trialDays}-day free trial starts today and runs until {new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000).toLocaleDateString()}. No credit card is needed now.
                </p>

                {promoDays && (
                  <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg text-sm font-medium">
                    🎉 Promo code {promoCode.trim()} applied: {promoDays} days free.
                  </div>
                )}

                {/* Order Summary */}
                <div className="bg-gray-50 rounded-lg p-6 mb-8">
                  <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{selectedTierInfo?.name}</span>
                      <span className="font-semibold">${selectedTierInfo?.price}/month</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Free Trial</span>
                      <span className="font-semibold text-green-600">{trialDays} days</span>
                    </div>
                    <div className="border-t border-gray-200 pt-3 flex justify-between">
                      <span className="font-semibold text-gray-900">Due Today</span>
                      <span className="font-bold text-gray-900">$0.00</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      If you choose to subscribe after the trial, the plan is ${selectedTierInfo?.price}/month
                    </div>
                  </div>
                </div>


                <form onSubmit={handleSignup}>
                  <div className="mb-6">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" required />
                      <span className="text-sm text-gray-600">
                        I agree to the{' '}
                        <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Terms of Service</a>
                        {' '}and{' '}
                        <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Privacy Policy</a>
                      </span>
                    </label>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition"
                      disabled={loading}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50"
                      disabled={loading}
                    >
                      {loading ? 'Creating Account...' : 'Start Free Trial'}
                    </button>
                  </div>
                </form>

              </div>
            )}
          </div>

          {/* Trust Indicators */}
          <div className="mt-8 text-center text-sm text-gray-600">
            <p>✓ {trialDays}-day free trial • ✓ No credit card required • ✓ Cancel anytime</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;