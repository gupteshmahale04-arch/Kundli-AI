import React, { useState } from "react";
import { KundliRequest, KundliResponse, LanguageCode } from "../types/kundli";

interface BirthDetailsFormProps {
  language: LanguageCode;
  isLoading: boolean;
  recentReadings: KundliResponse[];
  onSubmit: (request: KundliRequest) => void;
  onSelectRecent: (reading: KundliResponse) => void;
}

const POPULAR_CITIES = [
  "Varanasi, Uttar Pradesh",
  "Jaipur, Rajasthan",
  "New Delhi, India",
  "Ujjain, Madhya Pradesh",
  "Mumbai, Maharashtra",
  "Bengaluru, Karnataka",
];

export const BirthDetailsForm: React.FC<BirthDetailsFormProps> = ({
  language,
  isLoading,
  recentReadings,
  onSubmit,
  onSelectRecent,
}) => {
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("1998-04-14");
  const [timeOfBirth, setTimeOfBirth] = useState("06:45");
  const [placeOfBirth, setPlaceOfBirth] = useState("Varanasi, Uttar Pradesh");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dateOfBirth || !timeOfBirth || !placeOfBirth.trim()) {
      return;
    }
    onSubmit({
      full_name: fullName.trim() || undefined,
      date_of_birth: dateOfBirth,
      time_of_birth: timeOfBirth,
      place_of_birth: placeOfBirth.trim(),
      language,
    });
  };

  return (
    <aside className="register-panel no-print">
      <div className="panel-header">
        <span className="panel-step">
          {language === "hi" ? "जन्म विवरण पंजिका" : "Janma Vivaran Register"}
        </span>
        <h2>{language === "hi" ? "जन्म विवरण दर्ज करें" : "Enter Birth Details"}</h2>
        <p>
          {language === "hi"
            ? "सटीक जन्म तिथि, समय और जन्म स्थान के आधार पर पारंपरिक जन्म पत्रिका प्राप्त करें।"
            : "Provide birth date, time, and place to prepare a structured Vedic Janma Patrika."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="birth-form">
        <div className="field-group">
          <label htmlFor="full-name">
            {language === "hi" ? "जातक का नाम (वैकल्पिक)" : "Full Name (Optional)"}
          </label>
          <input
            id="full-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={language === "hi" ? "उदा. आरव शर्मा" : "e.g. Aarav Sharma"}
            maxLength={100}
          />
        </div>

        <div className="field-row">
          <div className="field-group">
            <label htmlFor="dob">
              {language === "hi" ? "जन्म तिथि" : "Date of Birth"}
              <span className="required-mark">*</span>
            </label>
            <input
              id="dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="tob">
              {language === "hi" ? "जन्म समय" : "Time of Birth"}
              <span className="required-mark">*</span>
            </label>
            <input
              id="tob"
              type="time"
              value={timeOfBirth}
              onChange={(e) => setTimeOfBirth(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="pob">
            {language === "hi" ? "जन्म स्थान" : "Place of Birth"}
            <span className="required-mark">*</span>
          </label>
          <input
            id="pob"
            type="text"
            value={placeOfBirth}
            onChange={(e) => setPlaceOfBirth(e.target.value)}
            placeholder={
              language === "hi"
                ? "शहर, राज्य (उदा. वाराणसी, उत्तर प्रदेश)"
                : "City, State (e.g. Varanasi, Uttar Pradesh)"
            }
            required
            minLength={2}
            maxLength={120}
          />
          <div className="city-chips" aria-label="Quick city suggestions">
            {POPULAR_CITIES.map((city) => (
              <button
                key={city}
                type="button"
                className={`city-chip ${placeOfBirth === city ? "selected" : ""}`}
                onClick={() => setPlaceOfBirth(city)}
              >
                {city.split(",")[0]}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading
            ? language === "hi"
              ? "पत्रिका तैयार की जा रही है..."
              : "Preparing Patrika..."
            : language === "hi"
              ? "जन्म पत्रिका तैयार करें"
              : "Prepare Janma Patrika"}
        </button>
      </form>

      {recentReadings.length > 0 && (
        <div className="recent-block">
          <h3>{language === "hi" ? "हाल की पत्रिकाएँ" : "Recent Patrikas"}</h3>
          <ul className="recent-list">
            {recentReadings.map((item, idx) => (
              <li key={`${item.generated_at}-${idx}`}>
                <button
                  type="button"
                  className="recent-item-btn"
                  onClick={() => onSelectRecent(item)}
                >
                  <span className="recent-name">
                    {item.full_name ||
                      (item.language === "hi" ? "अनाम जातक" : "Unnamed Native")}
                  </span>
                  <span className="recent-meta">
                    {item.date_of_birth} · {item.time_of_birth} ·{" "}
                    {item.place_of_birth.split(",")[0]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
};
