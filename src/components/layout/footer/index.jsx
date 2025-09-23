import React from "react";
import { Link } from "react-router-dom";
import "./index.css";
import { Logo } from "../../../assets/images";

const Footer = () => {
  return (
    <footer>
      <div className="footer">
        <div className="footer-top">
          <div className="footer-left">
            <img src={Logo} alt="Logo" className="footer-logo" />
            <p>
              Помощник в публикации статей, журналов. Список популярных
              международных конференций. Всё для студентов и преподавателей.
            </p>
          </div>
          <div className="footer-right">
            <div className="footer-links">
              <span>Ресурсы</span>
              <Link to="/">Журналы</Link>
              <Link to="/">Газеты</Link>
              <Link to="/">Диплом</Link>
            </div>
            <div className="footer-links">
              <span>О нас</span>
              <Link to="/">Контакты</Link>
              <Link to="/">Помощь</Link>
              <Link to="/">Заявки</Link>
            </div>
            <div className="footer-links">
              <span>Помощь</span>
              <Link to="/">Часто задаваемые вопросы</Link>
            </div>
          </div>
        </div>
        <p className="footer-bottom">
          © {new Date().getFullYear()} Udevs Blog. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
