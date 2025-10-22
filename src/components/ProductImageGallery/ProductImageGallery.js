// src/components/ProductImageGallery/ProductImageGallery.js

// images 대신 imageUrl prop을 받습니다.
function ProductImageGallery({ imageUrl, alt }) { 

  return (
    <div className="image-gallery-container">
      {/* prop 이름을 imageUrl로 변경 */}
      <img src={imageUrl} alt={alt} className="main-product-image" /> 
      <div className="thumbnail-list">
      </div>
    </div>
  );
}

export default ProductImageGallery;