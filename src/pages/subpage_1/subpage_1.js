// frontend/src/pages/subpage_1/subpage_1.js

import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import './subpage_1.css';
import { FaThList, FaThLarge, FaSearch } from 'react-icons/fa';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const categories = ['침대', '의자', '책상', '소파', '책장', '인테리어', '기타'];
const brands = ['에이스', '한샘', '이케아'];

// 상품 이름에 따라 카테고리를 추론하는 헬퍼 함수
const getCategoryFromName = (name) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('침대')) {
    return '침대';
  }
  if (lowerName.includes('의자')) {
    return '의자';
  }
  if (lowerName.includes('책상')) {
    return '책상';
  }
  if (lowerName.includes('소파')) {
    return '소파';
  }
  if (lowerName.includes('책장')) {
    return '책장';
  }
  // 추가적인 상품 이름에 따른 카테고리 로직을 여기에 구현할 수 있습니다.
  return '기타';
};

function SubPage1() {
  const query = useQuery();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const suggestionRef = useRef(null);

  const initialSearch = query.get('search') || query.get('keyword') || '';
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [committedSearchTerm, setCommittedSearchTerm] = useState(initialSearch);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [tempMinPrice, setTempMinPrice] = useState('');
  const [tempMaxPrice, setTempMaxPrice] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  // showSuggestions 상태 및 setter 제거됨 (ESLint 경고 해결)
  const [currentPage, setCurrentPage] = useState(1);
  const [isListView, setIsListView] = useState(false);
  const [searchCommitted, setSearchCommitted] = useState(initialSearch !== '');
  const [sortOrder, setSortOrder] = useState(null);
  const [products, setProducts] = useState([]); 
  const itemsPerPage = 18;

  useEffect(() => {
    inputRef.current?.focus();

    // 백엔드 API 호출
    fetch('/api/products')
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => {
        setProducts(data);
      })
      .catch(error => {
        console.error('Error fetching data:', error);
      });
  }, []);

  const handleSearch = () => {
    const encoded = encodeURIComponent(searchTerm.trim());
    navigate(`/subpage_1?search=${encoded}`);
    setCommittedSearchTerm(searchTerm);
    setSearchCommitted(true);
    setCurrentPage(1);
    // showSuggestions 관련 호출 제거됨
  };

  // 가격 검색 버튼 클릭 시에만 필터링 적용
  const handlePriceSearch = () => {
    setMinPrice(tempMinPrice);
    setMaxPrice(tempMaxPrice);
    setCurrentPage(1);
  };

  const toggleFilter = (value, setter, prev) => {
    setter(prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]);
  };

  const handleSort = (order) => {
    setSortOrder(order);
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(committedSearchTerm.toLowerCase());
    const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand);
    
    // getCategoryFromName 함수를 사용하여 카테고리 필터링
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(getCategoryFromName(product.name));
    
    const matchesMin = minPrice === '' || product.price >= parseInt(minPrice);
    const matchesMax = maxPrice === '' || product.price <= parseInt(maxPrice);
    
    return matchesSearch && matchesBrand && matchesCategory && matchesMin && matchesMax;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === 'lowToHigh') return a.price - b.price;
    if (sortOrder === 'highToLow') return b.price - a.price;
    return 0;
  });

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const visibleProducts = sortedProducts.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="subpage-container">
      <div className="page-title">
        <Link to="/">가구모아</Link>
      </div>

      <div className="search-bar" ref={suggestionRef}>
        <input
          type="text"
          placeholder="검색"
          ref={inputRef}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            // showSuggestions 관련 호출 제거됨
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch();
          }}
        />
        <button className="search-icon-button" onClick={handleSearch}><FaSearch /></button>
      </div>

      <div className="detail-filter-box">
        <div className="detail-filter-row">
          <div className="detail-filter-label">카테고리</div>
          <div className="detail-filter-options">
            {categories.map((cat) => (
              <label key={cat}>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat)}
                  onChange={() => toggleFilter(cat, setSelectedCategories, selectedCategories)}
                /> {cat}
              </label>
            ))}
          </div>
        </div>
        <div className="detail-filter-row">
          <div className="detail-filter-label">브랜드</div>
          <div className="detail-filter-options">
            {brands.map((b) => (
              <label key={b}>
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(b)}
                  onChange={() => toggleFilter(b, setSelectedBrands, selectedBrands)}
                /> {b}
              </label>
            ))}
          </div>
        </div>
        <div className="detail-filter-row">
          <div className="detail-filter-label">가격</div>
          <div className="price-filter-inputs">
            <input
              type="number"
              value={tempMinPrice}
              onChange={(e) => setTempMinPrice(e.target.value)}
              placeholder="최소"
            />
            <span>~</span>
            <input
              type="number"
              value={tempMaxPrice}
              onChange={(e) => setTempMaxPrice(e.target.value)}
              placeholder="최대"
            />
            <button onClick={handlePriceSearch}>검색</button>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        {searchCommitted && (
          <div className="result-count">총 {filteredProducts.length}개의 검색 결과</div>
        )}
        
        <div className="sort-options">
          <button 
            onClick={() => handleSort('lowToHigh')} 
            className={`sort-button ${sortOrder === 'lowToHigh' ? 'active' : ''}`}
          >
            가격 낮은순
          </button>
          <button 
            onClick={() => handleSort('highToLow')} 
            className={`sort-button ${sortOrder === 'highToLow' ? 'active' : ''}`}
          >
            가격 높은순
          </button>
        </div>

        <div className="toggle-view-button-wrapper-inline">
          <button
            onClick={() => setIsListView((prev) => !prev)}
            className="toggle-view-button"
            title={isListView ? '카드형 보기' : '리스트형 보기'}
          >
            {isListView ? <FaThLarge /> : <FaThList />}
          </button>
        </div>
      </div>

      <hr className="divider" />

      <div className={`product-grid ${isListView ? 'list-layout' : 'grid-layout'}`}>
        {visibleProducts.length > 0 ? (
          visibleProducts.map((item) => (
            <div
              className="product-card"
              key={item.id}
              onClick={() => navigate(`/subpage_2/${item.id}`, { state: { product: item } })}
              style={{ cursor: 'pointer' }}
            >
              <img src={`/api/image-proxy?url=${encodeURIComponent(item.imageUrl)}`} alt={item.name} />
              <div className="product-card-content">
                <h4>{item.name}</h4>
                <p>{item.price.toLocaleString()}원</p>
                <span className="brand">{item.brand}</span>
              </div>
            </div>
          ))
        ) : (
          <p>검색 결과가 없습니다.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={currentPage === i + 1 ? 'active' : ''}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default SubPage1;