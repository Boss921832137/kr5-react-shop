import { Link } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import LoadState from "../components/LoadState";
import ProductList from "../components/ProductList";
import { imageUrl } from "../utils/productUtils";

export default function HomePage() {
  const state = useProducts();
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Магазин кофе «Зерно»</span>
          <h1>
            Хороший день
            <br />
            начинается с кофе.
          </h1>
          <p>
            Свежие зёрна и простые вещи для любимого утреннего ритуала. Выберите
            свой вкус.
          </p>
          <Link className="button" to="/catalog">
            Выбрать кофе
          </Link>
        </div>
        <img
          src={imageUrl("images/hero.jpg")}
          alt="Чашка кофе на блюдце"
          width="1200"
          height="840"
        />
      </section>
      <section className="advantages" aria-label="Преимущества">
        <div>
          <h2>Свежая обжарка</h2>
          <p>Кофе в зёрнах для каждого дня</p>
        </div>
        <div>
          <h2>На ваш вкус</h2>
          <p>От цветочных нот до шоколада</p>
        </div>
        <div>
          <h2>Всё под рукой</h2>
          <p>Посуда и аксессуары для заваривания</p>
        </div>
      </section>
      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">С чего начать</span>
            <h2>Попробуйте эти сорта</h2>
          </div>
          <Link to="/catalog">Весь каталог</Link>
        </div>
        <LoadState {...state} />
        {!state.loading &&
          !state.error &&
          (state.data.length ? (
            <ProductList products={state.data.slice(0, 3)} />
          ) : (
            <p className="state-panel">Товары пока не добавлены.</p>
          ))}
      </section>
    </>
  );
}
