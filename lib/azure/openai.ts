import { AzureOpenAI } from "openai";
import {
  DefaultAzureCredential,
  getBearerTokenProvider,
} from "@azure/identity";

const API_VERSION = process.env.AZURE_OPENAI_API_VERSION ?? "2024-10-21";
const COGNITIVE_SCOPE = "https://cognitiveservices.azure.com/.default";

let client: AzureOpenAI | null = null;

export function getOpenAIClient(): AzureOpenAI {
  if (client) return client;

  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  if (!endpoint) {
    throw new Error("AZURE_OPENAI_ENDPOINT is not set");
  }

  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  if (apiKey) {
    client = new AzureOpenAI({ endpoint, apiKey, apiVersion: API_VERSION });
  } else {
    const azureADTokenProvider = getBearerTokenProvider(
      new DefaultAzureCredential(),
      COGNITIVE_SCOPE,
    );
    client = new AzureOpenAI({
      endpoint,
      azureADTokenProvider,
      apiVersion: API_VERSION,
    });
  }

  return client;
}

export const OPENAI_DEPLOYMENT = process.env.AZURE_OPENAI_DEPLOYMENT_NAME ?? "";
export const EMBEDDING_DEPLOYMENT =
  process.env.AZURE_OPENAI_EMBEDDING_DEPLOYMENT ?? "";
