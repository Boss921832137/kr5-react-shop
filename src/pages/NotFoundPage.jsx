import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return (
    <section className="state-panel not-found">
      <span className="error-code">404</span>
      <h1>Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь к выбору кофе.</p>
      <Link className="button" to="/">
        На главную
      </Link>
    </section>
  );
}
