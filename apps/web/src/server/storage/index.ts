import { cloudflare } from "@better-upload/server/clients";

type StorageClient = ReturnType<typeof cloudflare>;

let storageClient: StorageClient | undefined;

function getStorageClient(): StorageClient {
  storageClient ??= cloudflare({
    accountId: process.env.R2_ACCOUNT_ID!,
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  });

  return storageClient;
}

// Next.js evaluates API route modules during production builds. Defer R2
// credential validation until a storage operation is actually performed.
export const s3Client = new Proxy({} as StorageClient, {
  get(_target, property) {
    const client = getStorageClient();
    const value = Reflect.get(client, property);

    return typeof value === "function" ? value.bind(client) : value;
  },
});
