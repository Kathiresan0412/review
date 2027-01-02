import { MongoClient } from 'mongodb';

declare global {
  // eslint-disable-next-line no-var
  var payrollMongoClientPromise: Promise<MongoClient> | undefined;
}

export async function payrollCollection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured.');
  const clientPromise = global.payrollMongoClientPromise ??= new MongoClient(uri).connect();
  const connected = await clientPromise;
  return connected.db(process.env.MONGODB_DB || 'cooler_city').collection<{ _id: string; month?: string; employee?: unknown; shifts?: unknown; updatedAt?: Date }>('payroll_months');
}
