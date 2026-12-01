import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function Header() {
  const { cart } = useShop();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const count = cart.reduce((sum, item) => sum + item.count, 0);
  return (
    <header className="header">
      <div className="container header-inner">
        <Link className="logo" to="/" onClick={() => setOpen(false)}>
          Зерно<span>.</span>
        </Link>
        <button
          className="menu-button secondary"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          Меню
        </button>
        <nav
          id="navigation"
          className={open ? "navigation open" : "navigation"}
          aria-label="Главное меню"
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
        >
          <NavLink to="/" end onClick={() => setOpen(false)}>
            Главная
          </NavLink>
          <NavLink to="/catalog" onClick={() => setOpen(false)}>
            Каталог
          </NavLink>
          <NavLink to="/favorites" onClick={() => setOpen(false)}>
            Избранное
          </NavLink>
          <NavLink to="/order" onClick={() => setOpen(false)}>
            Заявка
          </NavLink>
          <NavLink
            className="cart-link"
            to="/cart"
            onClick={() => setOpen(false)}
          >
            Корзина <span className="counter">{count}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
