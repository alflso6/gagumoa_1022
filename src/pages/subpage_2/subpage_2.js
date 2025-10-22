// src/pages/subpage_2/subpage_2.js - 제품 상세 스펙 HTML 연동 (최종본)

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
// ⭐ fetchProductSpecsHtml 임포트 추가
import { fetchProductReviews, fetchShopComparison, fetchProductDetailHtml, fetchProductSpecsHtml } from '../../data/api'; 
import ProductInfo from '../../components/ProductInfo/ProductInfo';
import ProductImageGallery from '../../components/ProductImageGallery/ProductImageGallery';
// import ProductTabs from '../../components/ProductTabs/ProductTabs'; // 기존 ProductTabs 제거
import { FaSearch } from 'react-icons/fa'; // FaSearch 아이콘 추가
import './subpage_2.css';

// 상품의 기본 정보를 가져오는 헬퍼 함수
const fetchProductData = async (id) => {
    try {
        const response = await fetch(`/api/products/${id}`); 
        if (!response.ok) {
            throw new Error('Product not found or API call failed');
        }
        return await response.json(); 
    } catch (error) {
        console.error('Error fetching core product data:', error);
        return null;
    }
};

function SubPage2() {
    const { id } = useParams();
    const navigate = useNavigate(); // 추가: 페이지 이동을 위한 hook
    const inputRef = useRef(null); // 추가: 검색창 참조
    
    const [productDetail, setProductDetail] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [shopComparison, setShopComparison] = useState([]); 
    const [detailHtml, setDetailHtml] = useState(''); 
    const [specsHtml, setSpecsHtml] = useState(''); // ⭐ 상세 스펙 HTML 상태 추가
    const [activeTab, setActiveTab] = useState('description'); 
    
    // 추가: 검색 기능 관련 state
    const [searchTerm, setSearchTerm] = useState(''); 

    useEffect(() => {
        const loadProductData = async () => {
            setLoading(true);
            try {
                // 1. 핵심 Product 데이터 Fetch
                const coreProduct = await fetchProductData(id); 
                
                if (!coreProduct) {
                    setProductDetail(null);
                    return; 
                }
                
                // 2. 리뷰, 쇼핑몰 비교, 상세 정보, 상세 스펙 데이터 병렬 Fetch
                let reviewsData = [];
                let shopComparisonData = [];
                let detailHtmlData = ''; 
                let specsHtmlData = ''; // ⭐ 상세 스펙 데이터 변수
                
                if (coreProduct.id && coreProduct.detailUrl) {
                    // ⭐ fetchProductSpecsHtml 호출 추가
                    const [reviewsResult, shopsResult, detailHtmlResult, specsHtmlResult] = await Promise.all([ 
                        fetchProductReviews(coreProduct.id), 
                        fetchShopComparison(coreProduct.detailUrl),
                        fetchProductDetailHtml(coreProduct.id),
                        fetchProductSpecsHtml(coreProduct.id) // ⭐ 새로운 함수 호출
                    ]);
                    
                    reviewsData = reviewsResult;
                    shopComparisonData = shopsResult;
                    detailHtmlData = detailHtmlResult; 
                    specsHtmlData = specsHtmlResult; // ⭐ 데이터 저장
                }
                
                // 3. 리뷰 데이터를 기반으로 평점 및 리뷰 수 계산
                const reviewCount = reviewsData.length;
                const averageRating = reviewCount > 0 
                    ? (reviewsData.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
                    : "0.0";
                    
                // 4. ProductInfo 컴포넌트가 기대하는 details 데이터 구조 생성
                const detailsData = { 
                    reviews: reviewsData,
                    rating: averageRating,
                    reviewCount: reviewCount
                };

                // 5. 최종 productDetail 객체 구조 설정
                setProductDetail({
                    product: coreProduct, 
                    details: detailsData 
                });
                
                setReviews(reviewsData); 
                setShopComparison(shopComparisonData);
                setDetailHtml(detailHtmlData); 
                setSpecsHtml(specsHtmlData); // ⭐ 상세 스펙 HTML 상태 업데이트

            } catch (error) {
                console.error("Failed to load product page data:", error);
                setProductDetail(null);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadProductData();
        }
    }, [id]);

    // 추가: 검색 핸들러 (SubPage1로 이동)
    const handleSearch = () => {
        const encoded = encodeURIComponent(searchTerm.trim());
        if (encoded) {
            // 검색어를 가지고 SubPage1로 이동
            navigate(`/subpage_1?search=${encoded}`); 
        }
    };


    // ⭐⭐ 리뷰 평점 스타 렌더링 헬퍼 함수
    const renderStars = (rating) => {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5 ? 1 : 0;
        const emptyStars = 5 - fullStars - halfStar;
        
        return (
            <>
                <span className="stars filled-stars">{'★'.repeat(fullStars)}</span>
                {halfStar > 0 && <span className="stars filled-stars">{'★'}</span>}
                <span className="stars empty-stars">{'★'.repeat(emptyStars)}</span>
            </>
        );
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'description':
                return (
                    <div 
                        className="product-detail-html"
                        dangerouslySetInnerHTML={{ __html: detailHtml }} 
                    />
                );
            case 'reviews':
                return (
                    <div className="review-section">
                        {/* <h3>상품 리뷰 ({productDetail.details.reviewCount}개)</h3> */}
                        {reviews.length > 0 ? (
                            reviews.map((review, index) => (
                                <div key={index} className="review-card">
                                    <div className="review-header">
                                        <div className="review-rating">
                                            <span className="reviewer-author">{review.author}</span>님
                                            <div style={{ marginLeft: '10px', display: 'inline-block'}}>
                                                {renderStars(review.rating)}
                                            </div>
                                        </div>
                                        <div className="review-date">{review.date}</div>
                                    </div>
                                    <p className="review-comment">{review.comment}</p>
                                </div>
                            ))
                        ) : (
                            <p>아직 등록된 리뷰가 없습니다.</p>
                        )}
                    </div>
                );
            case 'specs':
                // ⭐⭐⭐ 상세 스펙 HTML 렌더링 로직 추가 ⭐⭐⭐
                return (
                    <div 
                        className="product-specs-html" // 새로운 클래스 이름
                        dangerouslySetInnerHTML={{ __html: specsHtml }} 
                    />
                );
            default:
                return null;
        }
    };

    if (loading) {
        return <div className="subpage2-container">로딩 중...</div>;
    }

    if (!productDetail || !productDetail.product) { 
        return <div className="subpage2-container">상품 정보를 찾을 수 없습니다.</div>;
    }

    return (
        <div className="subpage2-container">
            {/* 1. 사이트 이름 추가 */}
            <div className="page-title">
                <Link to="/">가구모아</Link>
            </div>
            
            {/* 2. 검색창 추가 */}
            <div className="search-bar">
                <input
                  type="text"
                  placeholder="검색"
                  ref={inputRef}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch();
                  }}
                />
                <button className="search-icon-button" onClick={handleSearch}><FaSearch /></button>
            </div>
            
            {/* 💡 추가: 검색창과 제품 정보 사이의 구분선 */}
            <hr className="search-to-product-divider" /> 
            
            <div className="top-section">
                <ProductImageGallery imageUrl={productDetail.product.imageUrl} /> 
                <div className="product-info-container">
                    <ProductInfo 
                        product={productDetail.product} 
                        details={productDetail.details} 
                        shopData={shopComparison} 
                    />
                    {/* 바로구매/장바구니 버튼 div 유지 */}
                </div>
            </div>

            {/* ProductTabs 컴포넌트 대신 인라인 Tab 로직 구현 */}
            <div className="product-tabs-container">
                <div className="tab-buttons">
                    <button 
                        className={activeTab === 'description' ? 'active' : ''}
                        onClick={() => setActiveTab('description')}
                    >
                        상품 상세 정보
                    </button>
                    <button
                        className={activeTab === 'reviews' ? 'active' : ''}
                        onClick={() => setActiveTab('reviews')}
                    >
                        리뷰 ({productDetail.details.reviewCount})
                    </button>
                    <button
                        className={activeTab === 'specs' ? 'active' : ''}
                        onClick={() => setActiveTab('specs')}
                    >
                        상세 스펙
                    </button>
                </div>

                <div className="tab-content-wrapper">
                    {renderTabContent()}
                </div>
            </div>
            {/* 인라인 Tab 로직 구현 종료 */}

        </div>
    );
}

export default SubPage2;