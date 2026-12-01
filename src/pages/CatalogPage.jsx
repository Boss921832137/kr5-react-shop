import { useState } from "react";
import useProducts from "../hooks/useProducts";
import LoadState from "../components/LoadState";
import CatalogControls from "../components/CatalogControls";
import ProductList from "../components/ProductList";
import { selectProducts } from "../utils/productUtils";

export default function CatalogPage() {
  const state = useProducts();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const visible = selectProducts(state.data || [], search, category, sort);
  function reset() {
    setSearch("");
    setCategory("all");
    setSort("default");
  }
  return (
    <>
      <span className="eyebrow">Найдите свой вкус</span>
      <h1>Каталог</h1>
      <p className="intro">
        Кофе из разных уголков мира и аксессуары для его приготовления.
      </p>
      <CatalogControls
        search={search}
        category={category}
        sort={sort}
        onSearch={setSearch}
        onCategory={setCategory}
        onSort={setSort}
        onReset={reset}
      />
      <LoadState {...state} />
      {!state.loading && !state.error && (
        <>
          <p className="result-count" role="status">
            Найдено товаров: {visible.length}
          </p>
          {visible.length ? (
            <ProductList products={visible} />
          ) : (
            <div className="state-panel">
              <h2>Ничего не найдено</h2>
              <p>Попробуйте другое название или категорию.</p>
              <button onClick={reset}>Сбросить фильтры</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
