import { AzureOpenAI } from "openai";
import {
  AzureKeyCredential,
  SearchClient,
  SearchIndexClient,
} from "@azure/search-documents";
import { BlobServiceClient } from "@azure/storage-blob";
import {
  DefaultAzureCredential,
  getBearerTokenProvider,
} from "@azure/identity";

import {
  AZURE_SEARCH_INDEX_NAME,
  AZURE_STORAGE_CONTAINER_NAME,
} from "@/lib/constants";

const OPENAI_API_VERSION =
  process.env.AZURE_OPENAI_API_VERSION ?? "2024-10-21";
const COGNITIVE_SCOPE = "https://cognitiveservices.azure.com/.default";

export const CHAT_DEPLOYMENT = process.env.AZURE_OPENAI_DEPLOYMENT_NAME ?? "";
export const EMBEDDING_DEPLOYMENT =
  process.env.AZURE_OPENAI_EMBEDDING_DEPLOYMENT ?? "";

export interface ChunkDocument {
  id: string;
  videoId: string;
  chunkIndex: number;
  text: string;
  startTime: number;
  endTime: number;
  embedding: number[];
}

let openAIClient: AzureOpenAI | null = null;
let searchClient: SearchClient<ChunkDocument> | null = null;
let indexClient: SearchIndexClient | null = null;
let blobServiceClient: BlobServiceClient | null = null;

function buildOpenAIClient(): AzureOpenAI {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  if (!endpoint) throw new Error("AZURE_OPENAI_ENDPOINT is not set");

  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  if (apiKey) {
    return new AzureOpenAI({ endpoint, apiKey, apiVersion: OPENAI_API_VERSION });
  }

  const azureADTokenProvider = getBearerTokenProvider(
    new DefaultAzureCredential(),
    COGNITIVE_SCOPE,
  );
  return new AzureOpenAI({
    endpoint,
    azureADTokenProvider,
    apiVersion: OPENAI_API_VERSION,
  });
}

export function getChatClient(): AzureOpenAI {
  if (!openAIClient) openAIClient = buildOpenAIClient();
  return openAIClient;
}

export function getEmbeddingClient(): AzureOpenAI {
  if (!openAIClient) openAIClient = buildOpenAIClient();
  return openAIClient;
}

function searchEndpoint(): string {
  const endpoint = process.env.AZURE_SEARCH_ENDPOINT;
  if (!endpoint) throw new Error("AZURE_SEARCH_ENDPOINT is not set");
  return endpoint;
}

function searchCredential() {
  const apiKey = process.env.AZURE_SEARCH_API_KEY;
  return apiKey ? new AzureKeyCredential(apiKey) : new DefaultAzureCredential();
}

export function getSearchClient(): SearchClient<ChunkDocument> {
  if (!searchClient) {
    searchClient = new SearchClient<ChunkDocument>(
      searchEndpoint(),
      AZURE_SEARCH_INDEX_NAME,
      searchCredential(),
    );
  }
  return searchClient;
}

export function getIndexClient(): SearchIndexClient {
  if (!indexClient) {
    indexClient = new SearchIndexClient(searchEndpoint(), searchCredential());
  }
  return indexClient;
}

export function getBlobClient(): BlobServiceClient {
  if (blobServiceClient) return blobServiceClient;

  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  const accountUrl = process.env.AZURE_STORAGE_ACCOUNT_URL;

  if (connectionString) {
    blobServiceClient =
      BlobServiceClient.fromConnectionString(connectionString);
  } else if (accountUrl) {
    blobServiceClient = new BlobServiceClient(
      accountUrl,
      new DefaultAzureCredential(),
    );
  } else {
    throw new Error(
      "Set AZURE_STORAGE_CONNECTION_STRING or AZURE_STORAGE_ACCOUNT_URL",
    );
  }

  return blobServiceClient;
}

function blobName(videoId: string): string {
  return `${videoId}.json`;
}

export async function uploadJSON(
  videoId: string,
  data: unknown,
): Promise<void> {
  const container = getBlobClient().getContainerClient(
    AZURE_STORAGE_CONTAINER_NAME,
  );
  const block = container.getBlockBlobClient(blobName(videoId));
  const body = JSON.stringify(data);
  await block.upload(body, Buffer.byteLength(body), {
    blobHTTPHeaders: { blobContentType: "application/json" },
  });
}

export async function downloadJSON(videoId: string): Promise<unknown | null> {
  const container = getBlobClient().getContainerClient(
    AZURE_STORAGE_CONTAINER_NAME,
  );
  const block = container.getBlockBlobClient(blobName(videoId));
  try {
    const buf = await block.downloadToBuffer();
    return JSON.parse(buf.toString("utf8"));
  } catch (err: unknown) {
    const e = err as { statusCode?: number; code?: string };
    if (e?.statusCode === 404 || e?.code === "BlobNotFound") return null;
    throw err;
  }
}
