import { useState } from "react";

export const usePostApi = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const postData = async (path: string, body: any) => {
    setLoading(true);
    setError(null);

    const URL = "http://localhost:3000" + path;

    try {
      const response = await fetch(URL, {
        method: "POST",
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
      setData(json);
      return json;
    } catch (e) {
      setError((e as Error).message);
      setData(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, postData };
};
