import classNames from 'classnames';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../routes/config';
import UserNav from '../user-nav';

type HeaderProps = {
  isMain?: boolean;
};

function Header({ isMain = false }: HeaderProps) {
  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            <Link className={classNames('header__logo-link', { 'header__logo-link--active': isMain })} to={ROUTES.main.create()}>
              <img className="header__logo" src="/img/logo.svg" alt="6 cities logo" width="81" height="41" />
            </Link>
          </div>
          <UserNav />
        </div>
      </div>
    </header>
  );
}

export default Header;
