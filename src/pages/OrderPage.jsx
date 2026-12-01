import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FormField from "../components/FormField";
import LoadState from "../components/LoadState";
import useProducts from "../hooks/useProducts";
import { useShop } from "../context/ShopContext";
import { emptyForm, validateForm } from "../utils/formValidation";
import { readStorage, removeStorage, saveStorage } from "../utils/storage";
import { cartTotals, money } from "../utils/productUtils";
import { prepareOrder } from "../api/ordersApi";

const draftKey = "zerno-kr5-draft";
function readDraft() {
  const saved = readStorage(draftKey, {});
  const result = { ...emptyForm };
  for (const key of ["name", "email", "phone", "product", "comment"]) {
    if (typeof saved?.[key] === "string") result[key] = saved[key];
  }
  return result;
}

export default function OrderPage() {
  const state = useProducts();
  const [params] = useSearchParams();
  const { cart, clearCart } = useShop();
  const [values, setValues] = useState(() => {
    const draft = readDraft();
    return {
      ...draft,
      product:
        params.get("cart") === "1"
          ? "cart"
          : params.get("product") || draft.product,
    };
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [draftError, setDraftError] = useState(false);
  const request = useRef(null);
  const products = state.data || [];
  const items = cart.map((item) => ({
    ...item,
    product: products.find((p) => p.id === item.id),
  }));
  const cartReady =
    items.length > 0 && items.every((item) => item.product?.isAvailable);
  const selected = products.find((p) => String(p.id) === values.product);
  const orderItems =
    values.product === "cart"
      ? items.filter((item) => item.product?.isAvailable)
      : selected
        ? [{ product: selected, count: 1 }]
        : [];
  const promo = values.product === "cart" ? params.get("promo") : "";
  const totals = cartTotals(orderItems, promo);

  useEffect(() => {
    // Галочку согласия не сохраняем: её нужно поставить заново.
    const { agree, ...draft } = values;
    if (Object.values(draft).some(Boolean))
      setDraftError(!saveStorage(draftKey, draft));
    else removeStorage(draftKey);
  }, [values]);
  useEffect(() => () => request.current?.abort(), []);

  function change(e) {
    const { name, value, checked, type } = e.target;
    setValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setMessage("");
    setStatus("idle");
  }
  function clearDraft() {
    setValues({ ...emptyForm });
    setErrors({});
    setMessage("");
    setStatus("idle");
    removeStorage(draftKey);
  }
  async function submit(e) {
    e.preventDefault();
    if (status === "sending") return;
    const nextErrors = validateForm(values, products, cartReady);
    setErrors(nextErrors);
    setMessage("");
    if (Object.keys(nextErrors).length) {
      setStatus("error");
      setMessage("Исправьте ошибки в форме.");
      e.currentTarget.elements.namedItem(Object.keys(nextErrors)[0])?.focus();
      return;
    }
    setStatus("sending");
    request.current = new AbortController();
    try {
      const result = await prepareOrder(
        { ...values, items: orderItems, total: totals.total },
        request.current.signal,
      );
      if (values.product === "cart") clearCart();
      setValues({ ...emptyForm });
      removeStorage(draftKey);
      setMessage(
        `${result.name}, заявка успешно подготовлена. Это учебная демонстрация: данные не отправлялись на сервер.`,
      );
      setStatus("success");
    } catch (error) {
      if (error.name !== "AbortError") {
        setMessage("Не удалось подготовить заявку. Попробуйте ещё раз.");
        setStatus("error");
      }
    }
  }
  return (
    <>
      <span className="eyebrow">Последний шаг</span>
      <h1>Оформление заявки</h1>
      <p className="intro">Укажите контакты и выбранный товар.</p>
      <LoadState {...state} />
      {!state.loading && !state.error && (
        <div className="order-layout">
          <form className="order-form" noValidate onSubmit={submit}>
            <fieldset disabled={status === "sending"}>
              <legend className="visually-hidden">Контактные данные</legend>
              <div className="form-grid">
                <FormField
                  name="name"
                  label="Имя *"
                  value={values.name}
                  onChange={change}
                  error={errors.name}
                  autoComplete="name"
                  required
                  maxLength={60}
                />
                <FormField
                  name="email"
                  label="E-mail *"
                  type="email"
                  value={values.email}
                  onChange={change}
                  error={errors.email}
                  autoComplete="email"
                  required
                />
                <FormField
                  name="phone"
                  label="Телефон *"
                  type="tel"
                  value={values.phone}
                  onChange={change}
                  error={errors.phone}
                  autoComplete="tel"
                  placeholder="+7 999 123-45-67"
                  required
                />
                <FormField
                  name="product"
                  label="Товар *"
                  type="select"
                  value={values.product}
                  onChange={change}
                  error={errors.product}
                  required
                >
                  <option value="">Выберите товар</option>
                  {(cart.length > 0 || values.product === "cart") && (
                    <option value="cart">Все товары из корзины</option>
                  )}
                  {products.map((p) => (
                    <option
                      key={p.id}
                      value={String(p.id)}
                      disabled={!p.isAvailable}
                    >
                      {p.title}
                      {!p.isAvailable && " (нет в наличии)"}
                    </option>
                  ))}
                </FormField>
              </div>
              <FormField
                name="comment"
                label="Комментарий (до 500 символов)"
                type="textarea"
                value={values.comment}
                onChange={change}
                error={errors.comment}
              />
              <label className="checkbox">
                <input
                  type="checkbox"
                  name="agree"
                  checked={values.agree}
                  onChange={change}
                  aria-invalid={Boolean(errors.agree)}
                  aria-describedby={errors.agree ? "agree-error" : undefined}
                  required
                />
                Согласен на обработку персональных данных *
              </label>
              {errors.agree && (
                <p className="field-error" id="agree-error">
                  {errors.agree}
                </p>
              )}
              <div className="form-actions">
                <button type="submit">
                  {status === "sending" ? "Подготовка…" : "Отправить заявку"}
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={clearDraft}
                >
                  Очистить черновик
                </button>
              </div>
            </fieldset>
            <p
              className={status === "success" ? "message success" : "message"}
              role="status"
            >
              {message}
            </p>
            <p className="muted">
              Черновик хранится только в этом браузере. После успешной
              подготовки он очищается.
            </p>
            {draftError && (
              <p role="status">
                Не удалось сохранить черновик: хранилище браузера недоступно.
              </p>
            )}
          </form>
          <aside className="cart-summary">
            <h2>В заявке</h2>
            {orderItems.length ? (
              <>
                {orderItems.map((item) => (
                  <p className="summary-row" key={item.product.id}>
                    <span>
                      {item.product.title} × {item.count}
                    </span>
                    <span>{money(item.product.price * item.count)}</span>
                  </p>
                ))}
                {totals.discount > 0 && <p>Скидка: {money(totals.discount)}</p>}
                <p className="summary-total">
                  <span>Итого</span>
                  <strong>{money(totals.total)}</strong>
                </p>
              </>
            ) : (
              <p>Выберите товар в форме или перейдите сюда из корзины.</p>
            )}
            <p className="muted">
              Это учебный проект. Заявка не создаёт реальный заказ.
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
