import { useMemo, useState } from 'react';
import { GI_CATEGORIES, GLYCEMIC_INDEX_DATA, getGILevel } from '../../data/glycemicIndex';
import type { GILevel } from '../../data/glycemicIndex';
import { useAnimateOnMount } from '../../hooks';
import './GlycemicTable.scss';

interface GlycemicTableProps {
  className?: string;
}

export const GlycemicTable = ({ className = '' }: GlycemicTableProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [selectedLevel, setSelectedLevel] = useState<GILevel | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'gi'>('gi');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const isVisible = useAnimateOnMount();

  const filteredData = useMemo(() => {
    let data = [...GLYCEMIC_INDEX_DATA];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      data = data.filter(item => item.name.toLowerCase().includes(query));
    }

    if (selectedCategory !== 'Все') {
      data = data.filter(item => item.category === selectedCategory);
    }

    if (selectedLevel !== 'all') {
      data = data.filter(item => getGILevel(item.gi) === selectedLevel);
    }

    data.sort((a, b) => {
      if (sortBy === 'name') {
        return sortOrder === 'asc'
          ? a.name.localeCompare(b.name, 'ru')
          : b.name.localeCompare(a.name, 'ru');
      }

      return sortOrder === 'asc' ? a.gi - b.gi : b.gi - a.gi;
    });

    return data;
  }, [searchQuery, selectedCategory, selectedLevel, sortBy, sortOrder]);

  const handleSort = (field: 'name' | 'gi') => {
    if (sortBy === field) {
      setSortOrder(current => (current === 'asc' ? 'desc' : 'asc'));
      return;
    }

    setSortBy(field);
    setSortOrder('asc');
  };

  const getLevelLabel = (level: GILevel) => {
    switch (level) {
      case 'low':
        return 'Низкий';
      case 'medium':
        return 'Средний';
      case 'high':
        return 'Высокий';
      default:
        return '';
    }
  };

  return (
    <div className={`glycemic-table ${className} ${isVisible ? 'visible' : ''}`}>
      <div className="glycemic-table__header">
        <h2 className="glycemic-table__title">
          <svg className="glycemic-table__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            <path d="M9 14l2 2 4-4" />
          </svg>
          Таблица гликемических индексов
        </h2>
        <p className="glycemic-table__subtitle">
          Быстрый справочник ГИ продуктов для контроля уровня сахара.
        </p>
      </div>

      <div className="glycemic-table__filters">
        <div className="glycemic-table__search">
          <svg className="glycemic-table__search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Поиск продукта..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="glycemic-table__search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="glycemic-table__search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Очистить поиск"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="glycemic-table__filter-row">
          <div className="glycemic-table__filter-group">
            <label className="glycemic-table__filter-label">Категория</label>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="glycemic-table__select"
            >
              {GI_CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="glycemic-table__filter-group glycemic-table__filter-group--levels">
            <label className="glycemic-table__filter-label">Уровень ГИ</label>
            <div className="glycemic-table__level-buttons">
              <button
                type="button"
                className={`glycemic-table__level-btn ${selectedLevel === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedLevel('all')}
              >
                Все
              </button>
              <button
                type="button"
                className={`glycemic-table__level-btn glycemic-table__level-btn--low ${selectedLevel === 'low' ? 'active' : ''}`}
                onClick={() => setSelectedLevel('low')}
              >
                Низкий
              </button>
              <button
                type="button"
                className={`glycemic-table__level-btn glycemic-table__level-btn--medium ${selectedLevel === 'medium' ? 'active' : ''}`}
                onClick={() => setSelectedLevel('medium')}
              >
                Средний
              </button>
              <button
                type="button"
                className={`glycemic-table__level-btn glycemic-table__level-btn--high ${selectedLevel === 'high' ? 'active' : ''}`}
                onClick={() => setSelectedLevel('high')}
              >
                Высокий
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="glycemic-table__container">
        <table className="glycemic-table__table">
          <thead>
            <tr>
              <th
                className={`glycemic-table__th glycemic-table__th--sortable ${sortBy === 'name' ? 'active' : ''}`}
                onClick={() => handleSort('name')}
              >
                <span className="glycemic-table__sort-trigger">
                  <span>Продукт</span>
                  <span className="glycemic-table__sort-icon-wrap">
                    <svg
                      className={`glycemic-table__sort-icon ${sortBy === 'name' ? (sortOrder === 'asc' ? 'asc' : 'desc') : ''}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M7 15l5 5 5-5M7 9l5-5 5 5" />
                    </svg>
                  </span>
                </span>
              </th>
              <th className="glycemic-table__th glycemic-table__th--category">Категория</th>
              <th
                className={`glycemic-table__th glycemic-table__th--sortable ${sortBy === 'gi' ? 'active' : ''}`}
                onClick={() => handleSort('gi')}
              >
                <span className="glycemic-table__sort-trigger">
                  <span>ГИ</span>
                  <span className="glycemic-table__sort-icon-wrap">
                    <svg
                      className={`glycemic-table__sort-icon ${sortBy === 'gi' ? (sortOrder === 'asc' ? 'asc' : 'desc') : ''}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M7 15l5 5 5-5M7 9l5-5 5 5" />
                    </svg>
                  </span>
                </span>
              </th>
              <th className="glycemic-table__th">Уровень</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={4} className="glycemic-table__empty">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                  <span>Продукты не найдены</span>
                </td>
              </tr>
            ) : (
              filteredData.map((item, index) => {
                const level = getGILevel(item.gi);

                return (
                  <tr
                    key={`${item.name}-${index}`}
                    className="glycemic-table__row"
                    style={{ animationDelay: `${Math.min(index * 20, 500)}ms` }}
                  >
                    <td className="glycemic-table__td glycemic-table__td--name">{item.name}</td>
                    <td className="glycemic-table__td glycemic-table__td--category">
                      <span className="glycemic-table__category-badge">{item.category}</span>
                    </td>
                    <td className="glycemic-table__td glycemic-table__td--gi">
                      <span className={`glycemic-table__gi-value glycemic-table__gi-value--${level}`}>{item.gi}</span>
                    </td>
                    <td className="glycemic-table__td glycemic-table__td--level">
                      <span className={`glycemic-table__level-badge glycemic-table__level-badge--${level}`}>
                        {getLevelLabel(level)}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="glycemic-table__legend">
        <div className="glycemic-table__legend-item">
          <span className="glycemic-table__legend-dot glycemic-table__legend-dot--low"></span>
          <span>Низкий ГИ: 0-55</span>
        </div>
        <div className="glycemic-table__legend-item">
          <span className="glycemic-table__legend-dot glycemic-table__legend-dot--medium"></span>
          <span>Средний ГИ: 56-69</span>
        </div>
        <div className="glycemic-table__legend-item">
          <span className="glycemic-table__legend-dot glycemic-table__legend-dot--high"></span>
          <span>Высокий ГИ: 70+</span>
        </div>
      </div>
    </div>
  );
};
