import { useState } from "react";

export const usePatchApi = () => {
  const [error, setError] = useState<string | null>(null);

  const patchData = async (path: string, body: any) => {
    setError(null);

    const URL = "http://localhost:3000" + path;

    try {
      const response = await fetch(URL, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Error ${response.status}: ${text}`);
      }

      const json = await response.json();
      return json;
    } catch (e) {
      setError((e as Error).message);
      return null;
    }
  };

  return { error, patchData };
};
