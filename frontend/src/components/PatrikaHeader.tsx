import React from "react";
import { LanguageCode } from "../types/kundli";

interface PatrikaHeaderProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  hasReport: boolean;
  onPrint: () => void;
}

export const PatrikaHeader: React.FC<PatrikaHeaderProps> = ({
  language,
  onLanguageChange,
  hasReport,
  onPrint,
}) => {
  return (
    <header className="masthead">
      <div className="masthead-inner">
        <div className="brand-block">
          <div className="brand-emblem" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="42" height="42">
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="#A8321F"
                strokeWidth="1.5"
              />
              <polygon
                points="24,6 42,24 24,42 6,24"
                fill="none"
                stroke="#A8321F"
                strokeWidth="1.2"
              />
              <rect
                x="11.5"
                y="11.5"
                width="25"
                height="25"
                fill="none"
                stroke="#B86B11"
                strokeWidth="1.1"
              />
              <circle cx="24" cy="24" r="3.2" fill="#A8321F" />
            </svg>
          </div>
          <div>
            <div className="brand-kicker">
              {language === "hi" ? "वैदिक पंचांग एवं ज्योतिष" : "Vedic Panchang & Jyotish"}
            </div>
            <h1 className="brand-title">
              कुंडली <span className="brand-sep">·</span> Kundli
            </h1>
          </div>
        </div>

        <div className="masthead-actions no-print">
          <div className="lang-switch" role="group" aria-label="Language selection">
            <button
              type="button"
              className={`lang-btn ${language === "hi" ? "active" : ""}`}
              onClick={() => onLanguageChange("hi")}
            >
              हिन्दी
            </button>
            <button
              type="button"
              className={`lang-btn ${language === "en" ? "active" : ""}`}
              onClick={() => onLanguageChange("en")}
            >
              English
            </button>
          </div>

          {hasReport && (
            <button type="button" className="btn-secondary" onClick={onPrint}>
              <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
                <path
                  d="M5 7V3h10v4M5 14H3.5A1.5 1.5 0 0 1 2 12.5v-4A1.5 1.5 0 0 1 3.5 7h13A1.5 1.5 0 0 1 18 8.5v4a1.5 1.5 0 0 1-1.5 1.5H15M5 12h10v5H5v-5Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              {language === "hi" ? "प्रिंट पत्रिका" : "Print Patrika"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
