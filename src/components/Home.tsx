import React from "react";
import { Shield, Cpu, Lock, Database } from "lucide-react";
import { Auth } from "./Auth";

export function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
      <Auth
        userData={{
          isLoggedIn: false,
          storedIds: [],
          isGeneratingProof: false,
        }}
        onLogin={() => {}}
        onLogout={() => {}}
      />

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center gap-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="w-12 h-12 text-blue-400" />
              <h1 className="text-4xl font-bold text-white">PrivaProof</h1>
            </div>
            <p className="text-xl text-blue-200 max-w-2xl">
              Secure, anonymous identity verification powered by zero-knowledge
              proofs
            </p>
          </div>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mb-8">
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg text-center">
              <Cpu className="w-8 h-8 text-blue-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">
                ZK-SNARK Powered
              </h3>
              <p className="text-blue-200">
                Zero-knowledge verification system
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg text-center">
              <Lock className="w-8 h-8 text-blue-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">
                Privacy First
              </h3>
              <p className="text-blue-200">
                Your data stays private and secure
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg text-center">
              <Database className="w-8 h-8 text-blue-400 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">
                Immutable Proofs
              </h3>
              <p className="text-blue-200">Tamper-proof verification</p>
            </div>
          </div>

          <div className="text-center p-8 bg-white/10 backdrop-blur-sm rounded-lg">
            <p className="text-blue-200">
              Please login to verify your identity
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-6 text-center text-blue-200 bg-black/20 backdrop-blur-sm mt-12">
        <p>Made with ❤️ by Nihal, Siddarth, Chirag, Akshaj and Harkesh</p>
      </footer>
    </div>
  );
}
