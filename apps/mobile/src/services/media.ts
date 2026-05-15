import axios, { AxiosResponse } from "axios";

export const getSvg = async (url: string): Promise<string> => {
  if (!url) throw new Error("SVG URL is required");

  const response: AxiosResponse<string> = await axios.get(url, {
    timeout: 5000,
    headers: {
      Accept: "image/svg+xml,text/plain,*/*",
    },
  });
  return response.data;
};
