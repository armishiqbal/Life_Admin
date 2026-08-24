import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb+srv://armiishiqbal_db_user:c7ZVfBRUUTeufoox@cluster0.8jnioqm.mongodb.net/lifeadmin?retryWrites=true&w=majority";
const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;

export async function getMongoDB(): Promise<Db> {
  const client = await clientPromise;
  return client.db("lifeadmin");
}

export async function getCollection(collectionName: string) {
  const db = await getMongoDB();
  return db.collection(collectionName);
}
