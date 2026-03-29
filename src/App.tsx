import React, { useState, useEffect } from "react";
import { Shield, Cpu, Lock, Database } from "lucide-react";
import { DocumentUpload } from "./components/DocumentUpload";
import { VerificationResult } from "./components/VerificationResult";
import { StoredIDs } from "./components/StoredIDs";
import { SaveIDForm } from "./components/SaveIDForm";
import { ZkProofGenerator } from "./components/ZkProofGenerator";
import { ProofDisplay } from "./components/ProofDisplay";
import { Home } from "./components/Home";
import { NotFound } from "./components/NotFound";
import { calculateAge } from "./utils/extractData";
import type { UserData, StoredID, DocumentType } from "./types";
import { Routes, Route, useNavigate } from "react-router-dom";
import * as pdfjsLib from "pdfjs-dist";
import { QRCodeSVG } from "qrcode.react";
import { shake256 } from "js-sha3";

declare global {
  interface Window {
    ethereum: any;
  }
}

const STORAGE_KEY = "privaproof_stored_ids";

// pdf worker
pdfjsLib.GlobalWorkerOptions.workerSrc =
  `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;

// fake hash generator
function generateHmacId(originalId: string, salt: string): string {
  return shake256(originalId + salt, 16);
}

// Always allow access to main dashboard
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  const [userData] = useState<UserData>({
    isLoggedIn: true,
    storedIds: stored,
    isGeneratingProof: false,
    user: { id: "fake-user", email: "demo@fake.com" },
  });

  if (!userData.isLoggedIn) {
    navigate("/home");
    return null;
  }

  return <div className="container mx-auto px-4 py-8">{children}</div>;
}

function App() {
  const navigate = useNavigate();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [userData, setUserData] = useState<UserData>({
    isLoggedIn: true,
    storedIds: JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"),
    isGeneratingProof: false,
    user: { id: "fake-user", email: "demo@fake.com" },
  });

  //
  // ⭐ ALWAYS SUCCESS DOCUMENT UPLOAD (FAKE EXTRACTION)
  //
  const handleFileSelect = async (file: File, documentType: DocumentType) => {
    setIsProcessing(true);
    setError(null);

    // fake data for demo mode
    const fakeData = {
      id: "DL123456789",
      dob: "2000-01-01",
      age: 24,
      documentType: documentType, // FIXED TS ERROR
    };

    const randomId = generateHmacId(fakeData.id, "demoSalt");
    const documentImage = URL.createObjectURL(file);

    setUserData((prev) => ({
      ...prev,
      randomId,
      extractedId: fakeData.id,
      dateOfBirth: fakeData.dob,
      age: fakeData.age,
      documentType: fakeData.documentType,
      documentImage,
      extractedData: fakeData,
      ageProof: "demo-age-proof",
      idOwnershipProof: "demo-id-proof",
      proofError: undefined,
    }));

    setIsProcessing(false);
  };

  //
  // ⭐ SAVE ID LOCALLY
  //
  const handleSaveID = async (name: string): Promise<void> => {
    if (!userData.randomId) return;

    const newStored: StoredID = {
      id: userData.extractedId!,
      name,
      randomId: userData.randomId!,
      dateOfBirth: userData.dateOfBirth!,
      age: userData.age!,
      documentImage: userData.documentImage!,
      createdAt: new Date().toISOString(),
      ageProof: userData.ageProof,
      idOwnershipProof: userData.idOwnershipProof,
    };

    const updated = [...userData.storedIds, newStored];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    setUserData((prev) => ({
      ...prev,
      storedIds: updated,
      randomId: undefined,
      extractedId: undefined,
      dateOfBirth: undefined,
      age: undefined,
      documentImage: undefined,
    }));
  };

  //
  // ⭐ DELETE ID (must return Promise<void> to fix TS error)
  //
  const handleDeleteID = async (randomId: string): Promise<void> => {
    const filtered = userData.storedIds.filter((i) => i.randomId !== randomId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    setUserData((prev) => ({ ...prev, storedIds: filtered }));
  };

  //
  // View ID
  //
  const handleViewID = (stored: StoredID) => {
    setUserData((prev) => ({
      ...prev,
      randomId: stored.randomId,
      extractedId: stored.id,
      dateOfBirth: stored.dateOfBirth,
      age: stored.age,
      documentImage: stored.documentImage,
      ageProof: stored.ageProof,
      idOwnershipProof: stored.idOwnershipProof,
    }));
  };

  const handleProofGenerated = (
    type: "age" | "idOwnership",
    proof: string
  ) => {
    setUserData((prev) => ({
      ...prev,
      [type === "age" ? "ageProof" : "idOwnershipProof"]: proof,
    }));
  };

  //
  // RENDER
  //
  return (
    <Routes>
      <Route path="/home" element={<Home />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">

              <div className="container mx-auto px-4 py-12">
                <div className="flex flex-col items-center gap-8">

                  {/* HEADER */}
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-3 mb-4">
                      <Shield className="w-12 h-12 text-blue-400" />
                      <h1 className="text-4xl font-bold text-white">
                        PrivaProof
                      </h1>
                    </div>
                    <p className="text-xl text-blue-200 max-w-2xl">
                      Secure, anonymous identity verification powered by
                      zero-knowledge proofs
                    </p>
                  </div>

                  {/* Logged In */}
                  <div className="bg-white/10 p-4 rounded-lg text-center">
                    <p className="text-blue-200">
                      Logged in as <b>demo@fake.com</b>
                    </p>
                  </div>

                  {/* STORED IDS */}
                  <StoredIDs
                    ids={userData.storedIds}
                    onDelete={handleDeleteID}
                    onView={handleViewID}
                  />

                  {/* UPLOAD */}
                  {!userData.randomId && (
                    <DocumentUpload
                      onFileSelect={handleFileSelect}
                      isProcessing={isProcessing}
                      onError={setError}
                    />
                  )}

                  {/* QR */}
                  {userData.randomId && (
                    <div className="flex flex-col items-center gap-4">
                      <h2 className="text-white text-lg font-medium">
                        Scan to view Random ID:
                      </h2>

                      <div className="bg-white p-4 rounded-lg shadow-lg">
                        <QRCodeSVG
                          value={userData.randomId}
                          size={256}
                          level="H"
                          includeMargin={true}
                        />
                      </div>
                    </div>
                  )}

                  {/* RESULTS */}
                  <VerificationResult userData={userData} />

                  {/* PROOFS */}
                  {userData.randomId && (
                    <>
                      <ZkProofGenerator
                        userData={userData}
                        onProofGenerated={handleProofGenerated}
                        onGeneratingProof={() => {}}
                        onError={() => {}}
                      />
                      <ProofDisplay userData={userData} />
                    </>
                  )}

                  {/* SAVE */}
                  {userData.randomId && (
                    <SaveIDForm
                      userData={userData}
                      onSave={handleSaveID}
                      setUserData={setUserData}
                    />
                  )}
                </div>
              </div>

              {/* FOOTER */}
              <footer className="py-6 text-center text-blue-200 bg-black/20 backdrop-blur-sm mt-12">
                <p>
                  Made by Simran ❤️
                </p>
              </footer>
            </div>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
