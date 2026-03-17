"use client";

import { useState, useEffect, useRef } from "react";
import { jsPDF } from "jspdf";

// ✅ Modal Component
function NamePromptModal({
  isOpen,
  onSubmit,
  onCancel,
}: {
  isOpen: boolean;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (isOpen) setName("");
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: "rgba(255,255,255,0.95)",
        padding: "25px 30px",
        borderRadius: "15px",
        boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
        zIndex: 10000,
        width: "320px",
        textAlign: "center",
      }}
    >
      <h3>Please enter your name for the report</h3>

      <input
        type="text"
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          margin: "15px 0",
          borderRadius: "8px",
          border: "1px solid #ccc",
          color: "black",
        }}
      />

      <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
        <button
          onClick={() => onSubmit(name.trim() || "Anonymous")}
          style={{
            padding: "10px 30px",
            background: "#00b894",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Submit
        </button>

        <button
          onClick={onCancel}
          style={{
            padding: "10px 25px",
            background: "#e74c3c",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// ✅ Main Page
export default function AnimalGamePage() {
  const [gameResult, setGameResult] = useState<any>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [namePromptOpen, setNamePromptOpen] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // ✅ PDF GENERATION (FIXED)
  function generatePDF(name: string, result: string, data: any) {
  const doc = new jsPDF();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("ADHD Prediction Report for combined tasks games", 10, 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);

  doc.text(`Name: ${name}`, 10, 30);

  // ✅ Add metrics from gameResult
  doc.text(`Working Memory Performance: ${data?.working_memory ?? "N/A"}%`, 10, 45);
  doc.text(`Response Inhibition Performance: ${data?.response_inhibition ?? "N/A"}%`, 10, 55);
  doc.text(`Omission Errors: ${data?.omission_errors ?? "N/A"}`, 10, 65);
  doc.text(`Average Reaction Time: ${data?.avg_reaction_time ?? "N/A"} ms`, 10, 75);
  doc.text(`SD of Reaction Time: ${data?.sd_reaction_time ?? "N/A"} ms`, 10, 85);

  // ✅ Add prediction
  doc.setFont("helvetica", "bold");
  doc.text(`Prediction: ${result}`, 10, 100);

  doc.setFont("helvetica", "normal");
  doc.text("Thank you for participating!", 10, 120);

  doc.save("report.pdf");
}
  async function submitResults(data: any) {
    try {
      const res = await fetch("http://localhost:8000/submit_results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      alert(resData.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error saving results");
    }
  }

  async function getPrediction(data: any) {
    try {
      const res = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const resData = await res.json();

      setResult(resData.label === "ADHD" ? "ADHD Likely" : "No ADHD");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error fetching prediction");
    }
  }

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "GAME_RESULT" && event.data.data) {
        setGameResult(event.data.data);
        setResult(null);
        setError(null);

        submitResults(event.data.data);
        getPrediction(event.data.data);
      } else if (event.data?.type === "SHOW_NAME_PROMPT") {
        setNamePromptOpen(true);
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // ✅ UPDATED: Generate PDF here
  function handleNameSubmit(name: string) {
    setNamePromptOpen(false);

    if (result) {
      console.log(gameResult)
     generatePDF(name, result, gameResult); // ✅ FIXED
    }

    if (iframeRef.current) {
      iframeRef.current.contentWindow?.postMessage(
        { type: "NAME_SUBMITTED", name },
        "*"
      );
    }
  }

  function handleNameCancel() {
    setNamePromptOpen(false);

    if (iframeRef.current) {
      iframeRef.current.contentWindow?.postMessage(
        { type: "NAME_CANCELLED" },
        "*"
      );
    }
  }

  return (
    <>
      <div
        className="flex justify-center items-center"
        style={{
          width: "100vw",
          height: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          margin: 0,
          padding: 0,
          position: "relative",
        }}
      >
        <iframe
          ref={iframeRef}
          src="/game/index.html"
          title="Game"
          style={{
            width: "100vw",
            height: "100vh",
            border: "none",
            display: "block",
          }}
        />

        {result && (
          <p className="absolute top-6 left-6 text-lg font-bold text-gray-700">
            Result: {result}
          </p>
        )}

        {error && (
          <p className="absolute top-6 left-6 text-red-600">{error}</p>
        )}
      </div>

      <NamePromptModal
        isOpen={namePromptOpen}
        onSubmit={handleNameSubmit}
        onCancel={handleNameCancel}
      />
    </>
  );
}