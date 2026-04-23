import { useAnimateOnMount } from '../../hooks';
import './Header.scss';

export const Header = () => {
  const isVisible = useAnimateOnMount(100);

  return (
    <header className={`header ${isVisible ? 'header--visible' : ''}`}>
      <div className="header__container">
        <div className="header__logo">
          <div className="header__logo-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path 
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" 
                fill="url(#heart-gradient)"
              />
              <defs>
                <linearGradient id="heart-gradient" x1="2" y1="3" x2="22" y2="21" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366f1" />
                  <stop offset="1" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="header__logo-text">HealthTrack</span>
        </div>
        <nav className="header__nav">
          <span className="header__nav-item header__nav-item--active">Главная</span>
          <span className="header__nav-item">Статистика</span>
          <span className="header__nav-item">Профиль</span>
        </nav>
      </div>
    </header>
  );
};
