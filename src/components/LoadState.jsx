export default function LoadState({ loading, error, reload }) {
  if (loading)
    return (
      <div className="state-panel" role="status">
        <span className="loader" /> Загружаем товары…
      </div>
    );
  if (error)
    return (
      <div className="state-panel error" role="alert">
        <h2>Не удалось загрузить данные</h2>
        <p>{error}</p>
        <button onClick={reload}>Повторить загрузку</button>
      </div>
    );
  return null;
}
