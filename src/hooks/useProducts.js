import { useEffect, useState } from "react";
import { getProducts, getProductById } from "../api/productsApi";

export default function useProducts(productId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const request =
      productId === undefined
        ? getProducts(controller.signal)
        : getProductById(productId, controller.signal);
    request
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          setError(err.message || "Ошибка загрузки.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    // Ушли со страницы — отменяем старый запрос.
    return () => controller.abort();
  }, [productId, attempt]);
  return { data, loading, error, reload: () => setAttempt((n) => n + 1) };
}
