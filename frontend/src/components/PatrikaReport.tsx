import React from "react";
import { KundliResponse } from "../types/kundli";
import { NorthIndianChart } from "./NorthIndianChart";

interface PatrikaReportProps {
  reading: KundliResponse | null;
  isLoading: boolean;
  errorMessage: string | null;
}

export const PatrikaReport: React.FC<PatrikaReportProps> = ({
  reading,
  isLoading,
  errorMessage,
}) => {
  if (isLoading) {
    return (
      <section className="patrika-sheet state-sheet" aria-live="polite">
        <div className="loading-frame">
          <div className="loading-rule" />
          <h2>पत्रिका निर्माण प्रगति पर है · Preparing Janma Patrika</h2>
          <p>
            जन्म तिथि, समय और स्थान के अनुसार राशि, लग्न एवं जीवन के प्रमुख पहलुओं का विश्लेषण
            किया जा रहा है।
          </p>
        </div>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="patrika-sheet state-sheet" role="alert">
        <div className="error-frame">
          <h2>पत्रिका तैयार करने में समस्या · Unable to Generate Reading</h2>
          <p>{errorMessage}</p>
        </div>
      </section>
    );
  }

  if (!reading) {
    return (
      <section className="patrika-sheet empty-sheet">
        <div className="empty-border">
          <div className="empty-ornament" aria-hidden="true">
            <svg viewBox="0 0 80 80" width="64" height="64">
              <rect
                x="10"
                y="10"
                width="60"
                height="60"
                fill="none"
                stroke="#C8B496"
                strokeWidth="1.2"
              />
              <polygon
                points="40,10 70,40 40,70 10,40"
                fill="none"
                stroke="#A8321F"
                strokeWidth="1.2"
              />
              <line x1="10" y1="10" x2="70" y2="70" stroke="#C8B496" strokeWidth="1" />
              <line x1="70" y1="10" x2="10" y2="70" stroke="#C8B496" strokeWidth="1" />
            </svg>
          </div>
          <h2>वैदिक जन्म पत्रिका · Vedic Janma Patrika</h2>
          <p>
            बाईं ओर दिए गए पंजिका प्रपत्र में जन्म तिथि, समय और स्थान भरें। आपकी जन्म पत्रिका
            लग्न चक्र, राशि, कार्यक्षेत्र, स्वास्थ्य, आर्थिक स्थिति और जीवन मार्गदर्शन सहित यहाँ
            प्रदर्शित होगी।
          </p>
          <div className="empty-pillars">
            <span>राशि एवं लग्न</span>
            <span>लग्न कुंडली चक्र</span>
            <span>कार्य एवं आर्थिक योग</span>
            <span>स्वास्थ्य एवं संबंध</span>
          </div>
        </div>
      </section>
    );
  }

  const { sections, language } = reading;
  const isHi = language === "hi";
  const formattedTimestamp = new Date(reading.generated_at).toLocaleString(
    isHi ? "hi-IN" : "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );

  return (
    <article className="patrika-sheet">
      <div className="patrika-top-banner">
        <div>
          <span className="sheet-kicker">
            {isHi ? "अथ श्री जन्म पत्रिका" : "Janma Patrika Folio"}
          </span>
          <h2 className="native-heading">
            {reading.full_name || (isHi ? "जातक जन्म विश्लेषण" : "Native Birth Analysis")}
          </h2>
        </div>
        <div className="birth-meta-grid">
          <div>
            <span className="meta-label">{isHi ? "जन्म तिथि" : "Birth Date"}</span>
            <strong>{reading.date_of_birth}</strong>
          </div>
          <div>
            <span className="meta-label">{isHi ? "जन्म समय" : "Birth Time"}</span>
            <strong>{reading.time_of_birth}</strong>
          </div>
          <div>
            <span className="meta-label">{isHi ? "जन्म स्थान" : "Birth Place"}</span>
            <strong>{reading.place_of_birth}</strong>
          </div>
          <div>
            <span className="meta-label">{isHi ? "प्रस्तुति समय" : "Prepared"}</span>
            <strong>{formattedTimestamp}</strong>
          </div>
        </div>
      </div>

      <div className="overview-grid">
        <NorthIndianChart
          lagnaNumber={sections.lagna_number}
          rashiNumber={sections.rashi_number}
          language={language}
        />

        <div className="key-summary-grid">
          <div className="summary-card accent-terracotta">
            <span className="card-label">
              {isHi ? "चंद्र राशि (Zodiac Sign)" : "Zodiac Sign (Rashi)"}
            </span>
            <p className="card-value">{sections.rashi}</p>
          </div>
          <div className="summary-card accent-ochre">
            <span className="card-label">
              {isHi ? "संभावित लग्न (Ascendant)" : "Possible Ascendant (Lagna)"}
            </span>
            <p className="card-value">{sections.lagna}</p>
          </div>
          <div className="summary-card">
            <span className="card-label">
              {isHi ? "शुभ रंग (Lucky Color)" : "Lucky Color"}
            </span>
            <p className="card-value">{sections.lucky_color}</p>
          </div>
          <div className="summary-card">
            <span className="card-label">
              {isHi ? "शुभ अंक (Lucky Number)" : "Lucky Number"}
            </span>
            <p className="card-value">{sections.lucky_number}</p>
          </div>
        </div>
      </div>

      <div className="analysis-sections">
        <section className="reading-section">
          <h3>{isHi ? "१. व्यक्तित्व एवं स्वभाव" : "1. Personality & Temperament"}</h3>
          <p>{sections.personality}</p>
        </section>

        <section className="reading-section">
          <h3>{isHi ? "२. कार्यक्षेत्र एवं आजीविका" : "2. Career & Vocation"}</h3>
          <p>{sections.career}</p>
        </section>

        <section className="reading-section">
          <h3>{isHi ? "३. प्रेम एवं पारिवारिक संबंध" : "3. Love & Relationships"}</h3>
          <p>{sections.love_relationships}</p>
        </section>

        <div className="two-col-sections">
          <section className="reading-section">
            <h3>{isHi ? "४. स्वास्थ्य एवं दिनचर्या" : "4. Health Insights"}</h3>
            <p>{sections.health}</p>
          </section>

          <section className="reading-section">
            <h3>{isHi ? "५. आर्थिक स्थिति एवं धन योग" : "5. Financial Outlook"}</h3>
            <p>{sections.finance}</p>
          </section>
        </div>

        <section className="traits-grid">
          <div className="trait-box strengths-box">
            <h3>{isHi ? "सबल पक्ष (Strengths)" : "Strengths"}</h3>
            <ul>
              {sections.strengths.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="trait-box weaknesses-box">
            <h3>{isHi ? "सावधानियाँ (Weaknesses)" : "Areas for Caution"}</h3>
            <ul>
              {sections.weaknesses.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="remedy-callout">
          <h3>{isHi ? "सात्विक एवं व्यावहारिक सुझाव" : "Practical Traditional Note"}</h3>
          <p>{sections.remedy_note}</p>
        </section>
      </div>

      <footer className="patrika-footer">
        <p>{sections.disclaimer}</p>
      </footer>
    </article>
  );
};
