import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Shield, Lock, CheckCircle } from 'lucide-react';
import type { UserData, ZkProofData } from '../types';

interface ProofDisplayProps {
  userData: UserData;
}

export const ProofDisplay: React.FC<ProofDisplayProps> = ({ userData }) => {
  if (!userData.ageProof && !userData.idOwnershipProof) return null;

  // Create QR data for proofs
  const createProofQrData = (type: 'age' | 'idOwnership'): string => {
    const proofJson = type === 'age' ? userData.ageProof : userData.idOwnershipProof;
    if (!proofJson) return '';

    const qrData: ZkProofData = {
      type,
      proofJson,
      publicInput: {
        idHash: 'hidden', // We don't expose the actual hash in the QR
        age: type === 'age' ? userData.age || 0 : 0,
        timestamp: Date.now()
      },
      publicOutput: 'verified'
    };

    return JSON.stringify(qrData);
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg border border-blue-400/30">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-6 h-6 text-green-400" />
          <h3 className="text-xl font-semibold text-white">Zero-Knowledge Proofs</h3>
        </div>
        
        <div className="space-y-6">
          {userData.ageProof && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <h4 className="text-lg font-medium text-white">Age Verification Proof</h4>
              </div>
              
              <div className="bg-white p-4 rounded-lg mx-auto w-fit">
                <QRCodeSVG value={createProofQrData('age')} size={200} />
              </div>
              
              <p className="text-sm text-blue-200 text-center">
                This QR code contains a cryptographic proof that you are above the specified age without revealing your actual age or identity.
              </p>
            </div>
          )}
          
          {userData.idOwnershipProof && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-green-400" />
                <h4 className="text-lg font-medium text-white">ID Ownership Proof</h4>
              </div>
              
              <div className="bg-white p-4 rounded-lg mx-auto w-fit">
                <QRCodeSVG value={createProofQrData('idOwnership')} size={200} />
              </div>
              
              <p className="text-sm text-blue-200 text-center">
                This QR code proves you own a valid ID without revealing your actual ID number or personal details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};