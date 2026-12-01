export const emptyForm = {
  name: "",
  email: "",
  phone: "",
  product: "",
  comment: "",
  agree: false,
};

export function validateForm(values, products, cartReady = false) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < 2 || name.length > 60 || !/^[\p{L}\s'’-]+$/u.test(name))
    errors.name = "Введите имя: от 2 до 60 букв.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Введите корректный e-mail, например ivan@mail.ru.";
  const digits = values.phone.replace(/\D/g, "");
  if (!/^[+\d\s()\-]+$/.test(values.phone) || !/^[78]\d{10}$/.test(digits))
    errors.phone = "Введите российский номер: 11 цифр, начинается с 7 или 8.";
  if (values.product === "cart") {
    if (!cartReady)
      errors.product = "Корзина пуста или содержит недоступные товары.";
  } else if (
    !products.some((p) => String(p.id) === values.product && p.isAvailable)
  )
    errors.product = "Выберите товар в наличии.";
  if (values.comment.length > 500)
    errors.comment = "Комментарий должен быть не длиннее 500 символов.";
  if (!values.agree) errors.agree = "Нужно согласие на обработку данных.";
  return errors;
}
