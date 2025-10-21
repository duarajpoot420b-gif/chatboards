'use client';
import React, { useState } from 'react';

const HomePage = () => {
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [countryCode, setCountryCode] = useState('+92');

  // Country codes mapping
  const countryCodes = {
    'Pakistan': '+92',
    'India': '+91', 
    'Bangladesh': '+880',
    'United States': '+1',
    'United Kingdom': '+44'
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCountry = e.target.value;
    setCountry(selectedCountry);
    setCountryCode(countryCodes[selectedCountry as keyof typeof countryCodes]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length >= 10) {
      // OTP page pe redirect with phone number
      window.location.href = `/otp?phone=${phone}&countryCode=${countryCode}`;
    }
  };

  return (
    <div>
      <div className="chatboard-container">
        {/* Header */}
        <div className="chatboard-header">
          <div className="logo-container">
            <div className="logo-bubble">💬</div>
            <div className="app-name">ChatBoard</div>
          </div>
          <p className="encryption-text">
            Your personal messages are end-to-end encrypted
          </p>
        </div>

        {/* Form Section */}
        <div className="form-section">
          <div className="section-title">
            <h2 className="main-title">Enter phone number</h2>
            <p className="subtitle">
              Select a country and enter your phone number.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Country Selection */}
            <div className="form-group">
              <label className="form-label">Country</label>
              <select 
                value={country}
                onChange={handleCountryChange}
                className="country-select"
              >
                <option value="Pakistan">Pakistan</option>
                <option value="India">India</option>
                <option value="Bangladesh">Bangladesh</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
              </select>
            </div>

            {/* Phone Input */}
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="phone-input-container">
                <span className="country-code">{countryCode}</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="Phone number"
                  className="phone-input"
                  required
                />
              </div>
            </div>

            {/* Next Button */}
            <button type="submit" className="next-button">
              Next
            </button>
          </form>

          {/* Footer */}
          <div className="footer">
            <p className="footer-text">
              By proceeding, you agree to our <span className="footer-link">Terms</span> and <span className="footer-link">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;