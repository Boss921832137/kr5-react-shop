// Компоненты обращаются к этим функциям, а не напрямую к JSON.
// Для реального сервера достаточно заменить адрес и запрос getProductById.
const productsUrl = `${import.meta.env?.BASE_URL || "/"}products.json`;

export async function getProducts(signal) {
  const response = await fetch(productsUrl, { signal });
  if (!response.ok)
    throw new Error("Не удалось загрузить товары. Попробуйте ещё раз.");
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Файл товаров содержит некорректный JSON.");
  }
  if (
    !Array.isArray(data) ||
    data.some(
      (p) =>
        !p ||
        !Number.isInteger(p.id) ||
        typeof p.title !== "string" ||
        !Number.isFinite(p.price) ||
        p.price < 0 ||
        typeof p.category !== "string" ||
        typeof p.image !== "string" ||
        typeof p.description !== "string" ||
        typeof p.isAvailable !== "boolean",
    )
  )
    throw new Error("Получены некорректные данные товаров.");
  return data;
}

export async function getProductById(productId, signal) {
  const products = await getProducts(signal);
  return (
    products.find((product) => String(product.id) === String(productId)) ?? null
  );
}
