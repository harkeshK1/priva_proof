import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { Shield, Lock, CheckCircle, XCircle } from "lucide-react";
import type { UserData } from "../types";

interface VerificationResultProps {
  userData: UserData;
}

export function VerificationResult({ userData }: VerificationResultProps) {
  if (!userData.randomId) return null;

  const qrData = JSON.stringify({
    randomId: userData.randomId,
    age: userData.age,
    documentImage: userData.documentImage,
  });

  const renderExtractedData = () => {
    if (!userData.extractedData) return null;

    const { documentType, name, gender, address, issueDate, expiryDate } =
      userData.extractedData;

    return (
      <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg w-full max-w-2xl">
        <h3 className="text-xl font-semibold text-white mb-4">
          Extracted Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-blue-200">Document Type</p>
            <p className="text-white font-medium capitalize">
              {documentType.replace("_", " ")}
            </p>
          </div>
          {name && (
            <div>
              <p className="text-blue-200">Name</p>
              <p className="text-white font-medium">{name}</p>
            </div>
          )}
          {gender && (
            <div>
              <p className="text-blue-200">Gender</p>
              <p className="text-white font-medium capitalize">{gender}</p>
            </div>
          )}
          {address && (
            <div className="md:col-span-2">
              <p className="text-blue-200">Address</p>
              <p className="text-white font-medium">{address}</p>
            </div>
          )}
          {issueDate && (
            <div>
              <p className="text-blue-200">Issue Date</p>
              <p className="text-white font-medium">{issueDate}</p>
            </div>
          )}
          {expiryDate && (
            <div>
              <p className="text-blue-200">Expiry Date</p>
              <p className="text-white font-medium">{expiryDate}</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg w-full max-w-2xl">
        <div className="flex items-center gap-4 mb-4">
          <CheckCircle className="w-8 h-8 text-green-400" />
          <h3 className="text-xl font-semibold text-white">
            Document Verified
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-blue-200">Original ID</p>
            <p className="text-white font-medium">{userData.extractedId}</p>
          </div>
          <div>
            <p className="text-blue-200">Random ID</p>
            <p className="text-white font-medium">{userData.randomId}</p>
          </div>
          <div>
            <p className="text-blue-200">Date of Birth</p>
            <p className="text-white font-medium">{userData.dateOfBirth}</p>
          </div>
          <div>
            <p className="text-blue-200">Age</p>
            <p className="text-white font-medium">{userData.age} years</p>
          </div>
          {userData.extractedData?.gender && (
            <div>
              <p className="text-blue-200">Gender</p>
              <p className="text-white font-medium capitalize">
                {userData.extractedData.gender}
              </p>
            </div>
          )}
          {userData.extractedData?.address && (
            <div className="md:col-span-2">
              <p className="text-blue-200">Address</p>
              <p className="text-white font-medium">
                {userData.extractedData.address}
              </p>
            </div>
          )}
        </div>
      </div>

      {userData.extractedData?.documentType !== "aadhar" &&
        renderExtractedData()}

      {userData.proofError && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-200 p-4 rounded-lg w-full max-w-2xl">
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            <span>{userData.proofError}</span>
          </div>
        </div>
      )}
    </div>
  );
}
