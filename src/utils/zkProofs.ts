import { Field, ZkProgram, Proof, VerificationKey, verify } from 'o1js';
import { SHA256 } from 'crypto-js';

export class IDDocument {
  id: string;
  dateOfBirth: string;
  name: string;
  hash: string;

  constructor(id: string, dateOfBirth: string, name: string) {
    this.id = id;
    this.dateOfBirth = dateOfBirth;
    this.name = name;
    this.hash = this.calculateHash();
  }

  calculateHash(): string {
    return SHA256(this.id + this.dateOfBirth + this.name).toString();
  }

  static fromData(data: { id: string; dateOfBirth: string; name: string }): IDDocument {
    return new IDDocument(data.id, data.dateOfBirth, data.name);
  }
}

export const IDVerifier = ZkProgram({
  name: 'IDVerifier',
  publicInput: Field,
  publicOutput: Field,
  methods: {
    verifyAge: {
      privateInputs: [Field, Field],
      async method(publicInput: Field, birthYear: Field, currentYear: Field) {
        const age = currentYear.sub(birthYear);
        age.assertGreaterThanOrEqual(Field.from(18));
        return { publicOutput: publicInput };
      },
    },
    verifyIdOwnership: {
      privateInputs: [Field],
      async method(publicInput: Field, idHash: Field) {
        idHash.assertEquals(publicInput);
        return { publicOutput: publicInput };
      },
    },
  },
});

export type IDVerifierProof = {
  proof: Proof<Field, Field>;
  publicInput: Field;
  publicOutput: Field;
};

let compiledVerificationKey: VerificationKey | undefined;

export async function generateAgeProof(
  birthYear: number,
  currentYear: number
): Promise<IDVerifierProof> {
  try {
    if (!Number.isInteger(birthYear) || !Number.isInteger(currentYear)) {
      throw new Error('Birth year and current year must be integers');
    }
    if (birthYear > currentYear) {
      throw new Error('Birth year cannot be greater than current year');
    }
    if (birthYear < 1900 || currentYear < 1900) {
      throw new Error('Invalid year value');
    }

    const result = await IDVerifier.verifyAge(
      Field.from(currentYear),
      Field.from(birthYear),
      Field.from(currentYear)
    );
    return {
      proof: result.proof,
      publicInput: Field.from(currentYear),
      publicOutput: result.publicOutput
    };
  } catch (error) {
    console.error('Error generating age proof:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to generate age proof');
  }
}

export async function generateIdOwnershipProof(
  idHash: string
): Promise<IDVerifierProof> {
  try {
    if (!idHash || typeof idHash !== 'string') {
      throw new Error('ID hash must be a non-empty string');
    }
    if (!/^[a-fA-F0-9]+$/.test(idHash)) {
      throw new Error('ID hash must be a valid hexadecimal string');
    }

    const result = await IDVerifier.verifyIdOwnership(
      Field.from(idHash),
      Field.from(idHash)
    );
    return {
      proof: result.proof,
      publicInput: Field.from(idHash),
      publicOutput: result.publicOutput
    };
  } catch (error) {
    console.error('Error generating ID ownership proof:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to generate ID ownership proof');
  }
}

export function serializeProof(proofData: IDVerifierProof): string {
  return JSON.stringify({
    proof: proofData.proof.toJSON(),
    publicInput: proofData.publicInput.toString(),
    publicOutput: proofData.publicOutput.toString()
  });
}

export function deserializeProof(serializedProof: string): IDVerifierProof {
  const data = JSON.parse(serializedProof);
  const rawProof = Proof.fromJSON(data.proof);
  return {
    proof: rawProof,
    publicInput: Field.from(data.publicInput),
    publicOutput: Field.from(data.publicOutput)
  };
}

export async function verifyProof(proofData: IDVerifierProof): Promise<boolean> {
  try {
    if (!compiledVerificationKey) {
      const { verificationKey } = await IDVerifier.compile();
      compiledVerificationKey = verificationKey;
    }
    return await verify(proofData.proof, compiledVerificationKey);
  } catch (error) {
    console.error('Error verifying proof:', error);
    return false;
  }
}

export async function verifyProofZk(proofData: IDVerifierProof): Promise<{ verified: boolean; error?: string }> {
  try {
    const verified = await verifyProof(proofData);
    return { verified };
  } catch (error) {
    return {
      verified: false,
      error: error instanceof Error ? error.message : 'Unknown error during verification'
    };
  }
} 