// Только имитация: персональные данные не уходят на сервер.
export function prepareOrder(order, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve({ name: order.name.trim() }), 800);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Отправка отменена", "AbortError"));
      },
      { once: true },
    );
  });
}
