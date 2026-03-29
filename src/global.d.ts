declare module '*.json' {
    const value: any;
    export default value;
}

declare module 'o1js' {
  export class Field {
    constructor(value: string | number);
    static from(value: string | number): Field;
    toString(): string;
    sub(other: Field): Field;
    assertGreaterThanOrEqual(value: Field): void;
    assertEquals(value: Field): void;
  }

  export class Poseidon {
    static hash(inputs: Field[]): Field;
  }

  export class Proof<T, U> {
    static fromJSON(json: any): Proof<any, any>;
    toJSON(): any;
  }

  export interface VerificationKey {
    // Add verification key properties as needed
  }

  export function verify(proof: Proof<any, any>, key: VerificationKey): Promise<boolean>;

  export const ZkProgram: {
    (config: {
      name: string;
      publicInput: any;
      publicOutput: any;
      methods: Record<string, {
        privateInputs: any[];
        method: (...args: any[]) => Promise<any>;
      }>;
    }): {
      compile: () => Promise<{ verificationKey: VerificationKey }>;
      verifyAge: (...args: any[]) => Promise<{ proof: Proof<any, any>; publicOutput: Field }>;
      verifyIdOwnership: (...args: any[]) => Promise<{ proof: Proof<any, any>; publicOutput: Field }>;
    };
  };
} 