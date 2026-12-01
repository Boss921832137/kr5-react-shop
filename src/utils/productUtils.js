export const categoryNames = {
  coffee: "Кофе в зёрнах",
  accessories: "Аксессуары",
};
export const money = (value) => `${value.toLocaleString("ru-RU")} ₽`;
export const imageUrl = (path) => `${import.meta.env.BASE_URL}${path}`;

export function selectProducts(products, search, category, sort) {
  const query = search.trim().toLocaleLowerCase("ru-RU");
  const result = products.filter(
    (p) =>
      p.title.toLocaleLowerCase("ru-RU").includes(query) &&
      (category === "all" || p.category === category),
  );
  if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") result.sort((a, b) => b.price - a.price);
  if (sort === "title")
    result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  return result;
}
export function cartTotals(items, promo) {
  const sum = items.reduce(
    (total, item) => total + item.product.price * item.count,
    0,
  );
  const discount = promo === "ZERNO10" ? Math.round(sum * 0.1) : 0;
  return { sum, discount, total: sum - discount };
}
