import {
  BlobServiceClient,
  ContainerClient,
} from "@azure/storage-blob";
import { DefaultAzureCredential } from "@azure/identity";
import { AZURE_STORAGE_CONTAINER_NAME } from "@/lib/constants";

let container: ContainerClient | null = null;

export function getBlobContainerClient(): ContainerClient {
  if (container) return container;

  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  const accountUrl = process.env.AZURE_STORAGE_ACCOUNT_URL;

  let service: BlobServiceClient;
  if (connectionString) {
    service = BlobServiceClient.fromConnectionString(connectionString);
  } else if (accountUrl) {
    service = new BlobServiceClient(accountUrl, new DefaultAzureCredential());
  } else {
    throw new Error(
      "Set AZURE_STORAGE_CONNECTION_STRING or AZURE_STORAGE_ACCOUNT_URL",
    );
  }

  container = service.getContainerClient(AZURE_STORAGE_CONTAINER_NAME);
  return container;
}
