const PINATA_API = "https://api.pinata.cloud";
const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;

export function getIpfsUrl(cid: string): string {
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}

export async function uploadJsonToIPFS(
  data: Record<string, unknown>,
  name?: string
): Promise<string> {
  const res = await fetch(`${PINATA_API}/pinning/pinJSONToIPFS`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: JSON.stringify({
      pinataContent: data,
      pinataMetadata: { name: name || "certchain-certificate" },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`IPFS upload failed [${res.status}]: ${errBody}`);
  }

  const result = await res.json();
  return result.IpfsHash as string;
}

export async function fetchFromIPFS<T = unknown>(cid: string): Promise<T> {
  const url = getIpfsUrl(cid);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch from IPFS [${res.status}]`);
  return res.json() as Promise<T>;
}
