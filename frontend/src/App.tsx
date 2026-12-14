import { useEffect, useState } from "react";
import { BirthDetailsForm } from "./components/BirthDetailsForm";
import { PatrikaHeader } from "./components/PatrikaHeader";
import { PatrikaReport } from "./components/PatrikaReport";
import { KundliRequest, KundliResponse, LanguageCode } from "./types/kundli";

const STORAGE_KEY = "koondalee_recent_patrikas_v1";

function loadSavedReadings(): KundliResponse[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [language, setLanguage] = useState<LanguageCode>("hi");
  const [reading, setReading] = useState<KundliResponse | null>(null);
  const [recentReadings, setRecentReadings] = useState<KundliResponse[]>(() =>
    loadSavedReadings()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const handleGenerate = async (request: KundliRequest) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/kundli", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const detail =
          payload && typeof payload.detail === "string"
            ? payload.detail
            : `Request failed with status ${response.status}`;
        throw new Error(detail);
      }

      const data = payload as KundliResponse;
      setReading(data);

      const updated = [
        data,
        ...recentReadings.filter(
          (item) =>
            !(
              item.date_of_birth === data.date_of_birth &&
              item.time_of_birth === data.time_of_birth &&
              item.place_of_birth === data.place_of_birth &&
              item.language === data.language
            )
        ),
      ].slice(0, 5);
      setRecentReadings(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota issues gracefully.
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unexpected network error.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRecent = (saved: KundliResponse) => {
    setErrorMessage(null);
    setLanguage(saved.language);
    setReading(saved);
  };

  return (
    <div className="app-shell">
      <PatrikaHeader
        language={language}
        onLanguageChange={setLanguage}
        hasReport={Boolean(reading)}
        onPrint={() => window.print()}
      />

      <main className="workspace-grid">
        <BirthDetailsForm
          language={language}
          isLoading={isLoading}
          recentReadings={recentReadings}
          onSubmit={handleGenerate}
          onSelectRecent={handleSelectRecent}
        />

        <PatrikaReport
          reading={reading}
          isLoading={isLoading}
          errorMessage={errorMessage}
        />
      </main>
    </div>
  );
}

export default App;
