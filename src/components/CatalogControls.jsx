export default function CatalogControls({
  search,
  category,
  sort,
  onSearch,
  onCategory,
  onSort,
  onReset,
}) {
  return (
    <div className="catalog-controls">
      <label>
        Поиск по названию
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Например, Эфиопия"
        />
      </label>
      <label>
        Категория
        <select value={category} onChange={(e) => onCategory(e.target.value)}>
          <option value="all">Все товары</option>
          <option value="coffee">Кофе в зёрнах</option>
          <option value="accessories">Аксессуары</option>
        </select>
      </label>
      <label>
        Сортировка
        <select value={sort} onChange={(e) => onSort(e.target.value)}>
          <option value="default">По умолчанию</option>
          <option value="price-asc">Сначала дешевле</option>
          <option value="price-desc">Сначала дороже</option>
          <option value="title">По названию</option>
        </select>
      </label>
      <button className="secondary" onClick={onReset}>
        Сбросить
      </button>
    </div>
  );
}
