const API_BASE = import.meta.env.VITE_API_URL;

export interface CertificatePayload {
  name: string;
  course: string;
  certificateId: string;
  date: string;
  ipfsCid: string;
  certHash: string;
  issuedBy: string;
}

export interface BackendCertificate extends CertificatePayload {
  _id: string;
}

export interface MessagePayload {
  name: string;
  certificateId: string;
  message: string;
}

export interface BackendMessage extends MessagePayload {
  _id: string;
  createdAt: string;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => "Unknown error");
    throw new Error(`API error [${res.status}]: ${text}`);
  }
  return res.json();
}

export async function getCertificates(): Promise<BackendCertificate[]> {
  const res = await fetch(`${API_BASE}/certificates`);
  return handleResponse<BackendCertificate[]>(res);
}

export async function createCertificate(data: CertificatePayload): Promise<BackendCertificate> {
  const res = await fetch(`${API_BASE}/certificates`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<BackendCertificate>(res);
}

export async function getCertificateById(id: string): Promise<BackendCertificate | null> {
  const res = await fetch(`${API_BASE}/certificates/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  const data = await handleResponse<BackendCertificate | null>(res);
  return data;
}

export async function getMessages(): Promise<BackendMessage[]> {
  const res = await fetch(`${API_BASE}/messages`);
  return handleResponse<BackendMessage[]>(res);
}

export async function createMessage(data: MessagePayload): Promise<BackendMessage> {
  const res = await fetch(`${API_BASE}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<BackendMessage>(res);
}
