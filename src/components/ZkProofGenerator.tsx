import React, { useState, useCallback } from "react";
import { Lock, Shield, AlertCircle, CheckCircle } from "lucide-react";
import {
  generateAgeProof,
  generateIdOwnershipProof,
  serializeProof,
  verifyProofZk,
  type IDVerifierProof,
  IDDocument
} from "../utils/zkProofs";
import type { UserData } from "../types";

interface ZkProofGeneratorProps {
  userData: UserData;
  onProofGenerated: (
    proofType: "age" | "idOwnership",
    proofJson: string
  ) => void;
  onGeneratingProof: (isGenerating: boolean) => void;
  onError: (error: string) => void;
}

export const ZkProofGenerator: React.FC<ZkProofGeneratorProps> = ({
  userData,
  onProofGenerated,
  onGeneratingProof,
  onError,
}) => {
  const [minAge, setMinAge] = useState(18); // Default to 18 years
  const [isGeneratingAgeProof, setIsGeneratingAgeProof] = useState(false);
  const [isGeneratingIdProof, setIsGeneratingIdProof] = useState(false);
  const [verificationInProgress, setVerificationInProgress] = useState(false);

  if (!userData.extractedId || !userData.age) {
    return (
      <div className="p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
        <p className="text-yellow-300">
          Please upload and process an ID document first to generate proofs.
        </p>
      </div>
    );
  }

  const verifyAndProcessProof = useCallback(async (proof: IDVerifierProof, proofType: "age" | "idOwnership") => {
    try {
      setVerificationInProgress(true);
      const { verified, error } = await verifyProofZk(proof);
      
      if (!verified || error) {
        throw new Error(error || "Proof verification failed");
      }

      const serializedProof = serializeProof(proof);
      onProofGenerated(proofType, serializedProof);
    } catch (error) {
      console.error(`Error verifying ${proofType} proof:`, error);
      onError(
        error instanceof Error
          ? error.message
          : `Failed to verify ${proofType} proof`
      );
    } finally {
      setVerificationInProgress(false);
    }
  }, [onProofGenerated, onError]);

  const handleGenerateAgeProof = async () => {
    if (!userData.age || !userData.extractedId || !userData.extractedData || !userData.dateOfBirth) {
      onError("Missing required data for age proof generation");
      return;
    }

    try {
      setIsGeneratingAgeProof(true);
      onGeneratingProof(true);

      const idDoc = new IDDocument(
        userData.extractedData.id,
        userData.dateOfBirth,
        userData.extractedData.name || ""
      );

      const proof = await generateAgeProof(
        parseInt(userData.dateOfBirth.split('-')[0]), // Extract year from dateOfBirth
        new Date().getFullYear() // Current year
      );

      await verifyAndProcessProof(proof, "age");
    } catch (error) {
      console.error("Error in age proof generation:", error);
      onError(
        error instanceof Error
          ? error.message
          : "Unknown error generating age proof"
      );
    } finally {
      setIsGeneratingAgeProof(false);
      onGeneratingProof(false);
    }
  };

  const handleGenerateIdOwnershipProof = async () => {
    if (!userData.extractedId || !userData.extractedData || !userData.dateOfBirth) {
      onError("Missing required data for ID ownership proof generation");
      return;
    }

    try {
      setIsGeneratingIdProof(true);
      onGeneratingProof(true);

      const idDoc = new IDDocument(
        userData.extractedData.id,
        userData.dateOfBirth,
        userData.extractedData.name || ""
      );

      const proof = await generateIdOwnershipProof(idDoc.hash);

      await verifyAndProcessProof(proof, "idOwnership");
    } catch (error) {
      console.error("Error in ID ownership proof generation:", error);
      onError(
        error instanceof Error
          ? error.message
          : "Unknown error generating ID ownership proof"
      );
    } finally {
      setIsGeneratingIdProof(false);
      onGeneratingProof(false);
    }
  };

  const isGenerating = isGeneratingAgeProof || isGeneratingIdProof || verificationInProgress;

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg border border-blue-400/30">
        <div className="flex items-center gap-3 mb-4">
          <Lock className="w-6 h-6 text-blue-400" />
          <h3 className="text-xl font-semibold text-white">
            Zero-Knowledge Proofs
          </h3>
        </div>

        <p className="text-blue-200 mb-6">
          Generate cryptographic proofs that verify your identity without
          revealing your personal information.
        </p>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="min-age"
                className="block text-sm font-medium text-blue-200"
              >
                Minimum Age to Verify
              </label>
              <span className="text-blue-300 text-sm">{minAge} years</span>
            </div>
            <input
              id="min-age"
              type="range"
              min="1"
              max="100"
              value={minAge}
              onChange={(e) => setMinAge(parseInt(e.target.value))}
              className="w-full h-2 bg-blue-900 rounded-lg appearance-none cursor-pointer"
              disabled={isGenerating}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 mt-6">
            <button
              onClick={handleGenerateAgeProof}
              disabled={isGenerating || !!userData.ageProof}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGeneratingAgeProof ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating Age Proof...
                </>
              ) : verificationInProgress ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verifying Proof...
                </>
              ) : userData.ageProof ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Age Proof Generated
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Prove I'm {minAge}+ Years Old
                </>
              )}
            </button>

            <button
              onClick={handleGenerateIdOwnershipProof}
              disabled={isGenerating || !!userData.idOwnershipProof}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGeneratingIdProof ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating ID Proof...
                </>
              ) : verificationInProgress ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verifying Proof...
                </>
              ) : userData.idOwnershipProof ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  ID Ownership Proof Generated
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Prove ID Ownership
                </>
              )}
            </button>
          </div>

          {userData.proofError && (
            <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-red-300">{userData.proofError}</p>
            </div>
          )}

          {(userData.ageProof || userData.idOwnershipProof) && !userData.proofError && (
            <div className="mt-4 p-3 bg-green-500/20 border border-green-500/30 rounded-lg">
              <p className="text-sm text-green-300">
                Proofs generated successfully! These cryptographic proofs can be
                used to verify your identity without revealing your personal
                information.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
