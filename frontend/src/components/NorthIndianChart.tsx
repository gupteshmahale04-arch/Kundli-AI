import React from "react";
import { LanguageCode } from "../types/kundli";

interface NorthIndianChartProps {
  lagnaNumber: number;
  rashiNumber: number;
  language: LanguageCode;
}

interface HouseCoord {
  house: number;
  x: number;
  y: number;
}

const HOUSE_COORDS: HouseCoord[] = [
  { house: 1, x: 150, y: 80 },
  { house: 2, x: 80, y: 36 },
  { house: 3, x: 35, y: 80 },
  { house: 4, x: 80, y: 150 },
  { house: 5, x: 35, y: 220 },
  { house: 6, x: 80, y: 264 },
  { house: 7, x: 150, y: 220 },
  { house: 8, x: 220, y: 264 },
  { house: 9, x: 265, y: 220 },
  { house: 10, x: 220, y: 150 },
  { house: 11, x: 265, y: 80 },
  { house: 12, x: 220, y: 36 },
];

export const NorthIndianChart: React.FC<NorthIndianChartProps> = ({
  lagnaNumber,
  rashiNumber,
  language,
}) => {
  const safeLagna = lagnaNumber >= 1 && lagnaNumber <= 12 ? lagnaNumber : 1;
  const safeRashi = rashiNumber >= 1 && rashiNumber <= 12 ? rashiNumber : 1;

  return (
    <div className="chart-frame">
      <div className="chart-caption-top">
        {language === "hi" ? "लग्न कुंडली चक्र (अनुमानित)" : "Lagna Kundli Chakra (Indicative)"}
      </div>
      <svg
        viewBox="0 0 300 300"
        className="kundli-svg"
        role="img"
        aria-label={
          language === "hi"
            ? "उत्तर भारतीय लग्न कुंडली चक्र"
            : "North Indian diamond Lagna Kundli chart"
        }
      >
        <rect
          x="6"
          y="6"
          width="288"
          height="288"
          fill="#FAF4E8"
          stroke="#C8B496"
          strokeWidth="1"
        />
        <rect
          x="10"
          y="10"
          width="280"
          height="280"
          fill="#FFFDF8"
          stroke="#A8321F"
          strokeWidth="1.75"
        />
        <line x1="10" y1="10" x2="290" y2="290" stroke="#A8321F" strokeWidth="1.1" />
        <line x1="290" y1="10" x2="10" y2="290" stroke="#A8321F" strokeWidth="1.1" />
        <polygon
          points="150,10 290,150 150,290 10,150"
          fill="none"
          stroke="#A8321F"
          strokeWidth="1.35"
        />

        {HOUSE_COORDS.map(({ house, x, y }) => {
          const signNum = ((safeLagna - 1 + (house - 1)) % 12) + 1;
          const isLagna = house === 1;
          const isRashi = signNum === safeRashi;

          return (
            <g key={house} transform={`translate(${x}, ${y})`}>
              <text
                x="0"
                y={isLagna || isRashi ? -4 : 4}
                textAnchor="middle"
                className="chart-sign-num"
              >
                {signNum}
              </text>
              {isLagna && (
                <text x="0" y="10" textAnchor="middle" className="chart-marker-lagna">
                  {language === "hi" ? "लग्न" : "Lagna"}
                </text>
              )}
              {isRashi && (
                <text
                  x="0"
                  y={isLagna ? 21 : 10}
                  textAnchor="middle"
                  className="chart-marker-rashi"
                >
                  {language === "hi" ? "चंद्र" : "Chandra"}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="chart-legend">
        <span>
          <i className="legend-dot legend-lagna" />
          {language === "hi" ? "लग्न भाव (प्रथम भाव)" : "Lagna (1st House)"}
        </span>
        <span>
          <i className="legend-dot legend-rashi" />
          {language === "hi" ? "चंद्र राशि स्थिति" : "Chandra Rashi"}
        </span>
      </div>
    </div>
  );
};
