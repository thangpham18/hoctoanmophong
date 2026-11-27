/**
 * Safe fetch helper that handles non-JSON responses, network failures, retries, and returns structured data
 */

export async function safeFetchJson<T = any>(
  url: string,
  options?: RequestInit,
  retries: number = 2
): Promise<T> {
  let lastError: any = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      let response: Response;
      try {
        response = await fetch(url, options);
      } catch (netErr: any) {
        console.warn(`[API Network Error attempt ${attempt + 1}/${retries + 1}] ${url}:`, netErr);
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 600 * Math.pow(1.5, attempt) + Math.random() * 200));
          continue;
        }
        throw new Error("Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.");
      }

      const contentType = response.headers.get("content-type") || "";
      const rawText = await response.text();

      // Check if content looks like HTML
      const isHtml =
        contentType.includes("text/html") ||
        rawText.trim().startsWith("<!DOCTYPE") ||
        rawText.trim().startsWith("<html") ||
        rawText.trim().startsWith("<!doctype");

      if (response.status === 413) {
        throw new Error("Kích thước tệp quá lớn. Vui lòng chọn tệp dung lượng nhỏ hơn (dưới 5MB) hoặc nén bớt ảnh.");
      }

      if (isHtml) {
        console.warn(`[HTML Response received for API] ${url} (status ${response.status}) attempt ${attempt + 1}`);
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 700 * Math.pow(1.5, attempt) + Math.random() * 200));
          continue;
        }
        // Try to extract JSON from HTML if embedded
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[0]);
            return parsed as T;
          } catch {}
        }
        throw new Error("Máy chủ đang xử lý yêu cầu hoặc gặp tải cao. Vui lòng thử lại sau giây lát.");
      }

      // Try parsing as JSON
      let data: any = null;
      try {
        data = JSON.parse(rawText);
      } catch (jsonErr) {
        // Try extracting json block from rawText
        const jsonMatch = rawText.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
        if (jsonMatch) {
          try {
            data = JSON.parse(jsonMatch[0]);
          } catch {}
        }

        if (!data) {
          console.warn(`[Non-JSON Response] ${url} (status ${response.status}):`, rawText.slice(0, 200));
          if (attempt < retries) {
            await new Promise((r) => setTimeout(r, 600 * Math.pow(1.5, attempt) + Math.random() * 200));
            continue;
          }
          throw new Error("Dữ liệu phản hồi từ máy chủ không hợp lệ. Vui lòng bấm thử lại.");
        }
      }

      if (!response.ok) {
        const errMsg = data?.error || data?.message || `Máy chủ phản hồi mã lỗi ${response.status}`;
        if (response.status >= 500 && attempt < retries) {
          console.warn(`[Server 5xx Error attempt ${attempt + 1}] ${url}:`, errMsg);
          await new Promise((r) => setTimeout(r, 600 * Math.pow(1.5, attempt) + Math.random() * 200));
          continue;
        }
        throw new Error(errMsg);
      }

      return data as T;
    } catch (err: any) {
      lastError = err;
      if (attempt < retries && !err?.message?.includes("Vui lòng cung cấp")) {
        await new Promise((r) => setTimeout(r, 600 * Math.pow(1.5, attempt) + Math.random() * 200));
        continue;
      }
      throw lastError;
    }
  }

  throw lastError || new Error("Không nhận được phản hồi từ hệ thống.");
}
