const Base_url = 'https://sardar.wskart.in/api';

const Api = {
  mobileSettings: `${Base_url}/mobile-settings`,
  signUp: `${Base_url}/register`,
  login: `${Base_url}/login`,
  banners: `${Base_url}/banners`,
  categories: `${Base_url}/categories`,
  subCategories: `${Base_url}/subcategories`,
  products: `${Base_url}/products`,
  productDetail: `${Base_url}/product`,
  profile: `${Base_url}/profile`,
  profileUpdate: `${Base_url}/profile/update`,
  addToCart: `${Base_url}/cart/add`,
  viewCart: `${Base_url}/cart`,
  updateQuantityInCart: `${Base_url}/cart/update-quantity`,
  removeToCart: `${Base_url}/cart/remove`,
  viewWishlist: `${Base_url}/wishlist`,
  addToWishlist: `${Base_url}/wishlist/add`,
  removeFromWishlist: `${Base_url}/wishlist/remove`,
  orders: `${Base_url}/orders`,
  orderDetail: `${Base_url}/order`,
  addOrder: `${Base_url}/order/submit`,
  deviceToken: `${Base_url}/device-token`,
  catalog: `${Base_url}/catelog`,
};

export default Api;
