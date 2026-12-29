import Iyzipay from "iyzipay";
import { prisma } from "@/lib/prisma";

export async function getIyzicoConfig() {
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });

    const isEnabled = settings?.iyzicoEnabled ?? Boolean(process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY);
    const apiKey = settings?.iyzicoApiKey || process.env.IYZICO_API_KEY || "";
    const secretKey = settings?.iyzicoSecretKey || process.env.IYZICO_SECRET_KEY || "";
    const isTestMode = settings?.iyzicoTestMode ?? true;
    const uri = isTestMode
      ? "https://sandbox-api.iyzipay.com"
      : settings?.iyzicoBaseUrl || process.env.IYZICO_BASE_URL || "https://api.iyzipay.com";

    return {
      isConfigured: isEnabled && Boolean(apiKey && secretKey),
      apiKey,
      secretKey,
      uri,
    };
  } catch {
    const isConfigured = Boolean(process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY);
    return {
      isConfigured,
      apiKey: process.env.IYZICO_API_KEY || "",
      secretKey: process.env.IYZICO_SECRET_KEY || "",
      uri: process.env.IYZICO_BASE_URL ?? "https://sandbox-api.iyzipay.com",
    };
  }
}

export async function getIyzicoClient(): Promise<Iyzipay> {
  const config = await getIyzicoConfig();
  // Kartla ödeme kapatılsa da eski siparişlerin sorgusu ve iadesi çalışmalı
  if (!config.apiKey || !config.secretKey) {
    throw new Error("iyzico API anahtarları tanımlı değil.");
  }
  return new Iyzipay({
    apiKey: config.apiKey,
    secretKey: config.secretKey,
    uri: config.uri,
  });
}

export type CheckoutFormInitializeData = Omit<
  Iyzipay.ThreeDSInitializePaymentRequestData,
  "paymentCard"
>;

export async function initializeCheckoutForm(
  data: CheckoutFormInitializeData
): Promise<Iyzipay.CheckoutFormInitialResult> {
  const client = await getIyzicoClient();
  return new Promise((resolve, reject) => {
    client.checkoutFormInitialize.create(
      data as Iyzipay.ThreeDSInitializePaymentRequestData,
      (err, result) => {
        if (err) return reject(err);
        if (result.status !== "success") {
          return reject(
            new Error(
              (result as unknown as { errorMessage?: string }).errorMessage ??
                "iyzico başlatma hatası"
            )
          );
        }
        resolve(result);
      }
    );
  });
}

export async function retrieveCheckoutForm(
  data: Iyzipay.CheckoutFormRetrieveRequestData
): Promise<Iyzipay.CheckoutFormRetrieveResult> {
  const client = await getIyzicoClient();
  return new Promise((resolve, reject) => {
    client.checkoutForm.retrieve(data, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
}


/** Tahsil edilen tutarın tamamını iyzico üzerinden iade eder. */
export async function refundIyzicoPayment(data: {
  paymentId: string;
  price: number;
  conversationId: string;
  ip: string;
}): Promise<{ success: boolean; error?: string; raw: object }> {
  const client = (await getIyzicoClient()) as unknown as {
    refundV2: {
      create: (
        request: object,
        callback: (error: Error | null, result: { status?: string; errorMessage?: string }) => void
      ) => void;
    };
  };
  return new Promise((resolve, reject) => {
    client.refundV2.create({ locale: "tr", currency: "TRY", ...data }, (error, result) => {
      if (error) return reject(error);
      resolve({ success: result.status === "success", error: result.errorMessage, raw: result });
    });
  });
}
