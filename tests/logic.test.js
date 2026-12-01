import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { selectProducts, cartTotals } from "../src/utils/productUtils.js";
import { validateForm, emptyForm } from "../src/utils/formValidation.js";
import { getProducts, getProductById } from "../src/api/productsApi.js";

const products = JSON.parse(
  readFileSync(new URL("../public/products.json", import.meta.url)),
);
const valid = {
  name: "Никита",
  email: "student@example.com",
  phone: "+7 (999) 123-45-67",
  product: "1",
  comment: "",
  agree: true,
};

test("поиск игнорирует регистр и пробелы, фильтры работают вместе", () => {
  assert.deepEqual(
    selectProducts(products, " ЭФИ ", "coffee", "default").map((p) => p.id),
    [1],
  );
  assert.equal(
    selectProducts(products, "Эфи", "accessories", "default").length,
    0,
  );
  assert.equal(selectProducts([], "", "all", "default").length, 0);
});
test("сортировка по цене и названию не меняет исходный массив", () => {
  const before = products.map((p) => p.id);
  assert.equal(
    selectProducts(products, "", "all", "price-asc")[0].title,
    "Кружка",
  );
  assert.equal(
    selectProducts(products, "", "all", "price-desc")[0].title,
    "Френч-пресс",
  );
  assert.equal(
    selectProducts(products, "", "all", "title")[0].title,
    "Бразилия",
  );
  assert.deepEqual(
    products.map((p) => p.id),
    before,
  );
});
test("сумма, скидка и пустая корзина", () => {
  const items = [
    { product: products[0], count: 2 },
    { product: products[1], count: 1 },
  ];
  assert.deepEqual(cartTotals(items, "ZERNO10"), {
    sum: 2470,
    discount: 247,
    total: 2223,
  });
  assert.equal(cartTotals(items, "wrong").total, 2470);
  assert.deepEqual(cartTotals([], "ZERNO10"), {
    sum: 0,
    discount: 0,
    total: 0,
  });
});
test("пустая форма не проходит, корректная проходит", () => {
  assert.equal(Object.keys(validateForm(emptyForm, products)).length, 5);
  assert.deepEqual(validateForm(valid, products), {});
});
test("проверяются имя, email, телефон, наличие и длина комментария", () => {
  const errors = validateForm(
    {
      ...valid,
      name: "<img>",
      email: "a@",
      phone: "abc79991234567",
      product: "5",
      comment: "a".repeat(501),
      agree: false,
    },
    products,
  );
  assert.deepEqual(Object.keys(errors).sort(), [
    "agree",
    "comment",
    "email",
    "name",
    "phone",
    "product",
  ]);
  assert.ok(validateForm({ ...valid, product: "999" }, products).product);
  assert.ok(
    validateForm({ ...valid, product: "cart" }, products, false).product,
  );
  assert.deepEqual(
    validateForm({ ...valid, product: "cart" }, products, true),
    {},
  );
});
test("API возвращает товары, выбранный товар или null", async (t) => {
  t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
    json: async () => products,
  }));
  assert.equal((await getProducts()).length, 10);
  assert.equal((await getProductById("1")).title, "Эфиопия");
  assert.equal(await getProductById("999"), null);
  assert.equal(await getProductById("1abc"), null);
});
test("API сообщает об HTTP-ошибке", async (t) => {
  t.mock.method(globalThis, "fetch", async () => ({ ok: false }));
  await assert.rejects(getProducts(), /Не удалось загрузить/);
});
test("API сообщает о битом JSON и неверной структуре", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
    json: async () => {
      throw new SyntaxError();
    },
  }));
  await assert.rejects(getProducts(), /некорректный JSON/);
  fetchMock.mock.mockImplementation(async () => ({
    ok: true,
    json: async () => ({ items: [] }),
  }));
  await assert.rejects(getProducts(), /некорректные данные/);
  fetchMock.mock.mockImplementation(async () => ({
    ok: true,
    json: async () => [null],
  }));
  await assert.rejects(getProducts(), /некорректные данные/);
});
test("API допускает пустой список и передаёт сигнал отмены", async (t) => {
  const controller = new AbortController();
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.equal(options.signal, controller.signal);
    return { ok: true, json: async () => [] };
  });
  assert.deepEqual(await getProducts(controller.signal), []);
});
