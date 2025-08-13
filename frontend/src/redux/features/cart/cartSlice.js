import { createSlice } from "@reduxjs/toolkit";
import { updateCart } from "../../../Utils/cartUtils";

const initialState = localStorage.getItem("cart")
  ? JSON.parse(localStorage.getItem("cart"))
  : { cartItems: [], shippingAddress: {}, paymentMethod: "Razorpay" };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { user, rating, numReviews, reviews, ...item } = action.payload;
      
      // Ensure the item has a proper _id field
      if (!item._id && item.product) {
        item._id = item.product;
      }
      
      if (!item._id) {
        console.error('Cart item is missing _id field:', item);
        return state;
      }
      
      const existItem = state.cartItems.find((x) => x._id === item._id);

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x._id === existItem._id ? { ...x, qty: item.qty } : x
        );
      } else {
        state.cartItems = [...state.cartItems, {
          ...item,
          addedAt: new Date().toISOString(),
          priceWhenAdded: item.price
        }];
      }
      return updateCart(state, item);
    },

    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((x) => x._id !== action.payload);
      return updateCart(state);
    },

    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
      localStorage.setItem("cart", JSON.stringify(state));
    },

    savePaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
      localStorage.setItem("cart", JSON.stringify(state));
    },

    clearCartItems: (state, action) => {
      state.cartItems = [];
      localStorage.setItem("cart", JSON.stringify(state));
    },

    resetCart: (state) => (state = initialState),
    
    // Smart Cart Features
    saveForLater: (state, action) => {
      const itemId = action.payload;
      const item = state.cartItems.find(x => x._id === itemId);
      if (item) {
        if (!state.savedForLater) state.savedForLater = [];
        state.savedForLater.push({
          ...item,
          savedAt: new Date().toISOString()
        });
        state.cartItems = state.cartItems.filter(x => x._id !== itemId);
        localStorage.setItem("cart", JSON.stringify(state));
      }
    },
    
    moveToCart: (state, action) => {
      const itemId = action.payload;
      if (state.savedForLater) {
        const item = state.savedForLater.find(x => x._id === itemId);
        if (item) {
          const { savedAt, ...cartItem } = item;
          state.cartItems.push(cartItem);
          state.savedForLater = state.savedForLater.filter(x => x._id !== itemId);
          localStorage.setItem("cart", JSON.stringify(state));
        }
      }
    },
    
    removeSavedItem: (state, action) => {
      if (state.savedForLater) {
        state.savedForLater = state.savedForLater.filter(x => x._id !== action.payload);
        localStorage.setItem("cart", JSON.stringify(state));
      }
    },
    
    updateItemNote: (state, action) => {
      const { itemId, note } = action.payload;
      const item = state.cartItems.find(x => x._id === itemId);
      if (item) {
        item.note = note;
        localStorage.setItem("cart", JSON.stringify(state));
      }
    },
    
    setPriceAlert: (state, action) => {
      const { itemId, alertPrice } = action.payload;
      if (!state.priceAlerts) state.priceAlerts = [];
      const existingAlert = state.priceAlerts.find(x => x.itemId === itemId);
      if (existingAlert) {
        existingAlert.alertPrice = alertPrice;
      } else {
        state.priceAlerts.push({ itemId, alertPrice, createdAt: new Date().toISOString() });
      }
      localStorage.setItem("cart", JSON.stringify(state));
    }
  },
});

export const {
  addToCart,
  removeFromCart,
  savePaymentMethod,
  saveShippingAddress,
  clearCartItems,
  resetCart,
  saveForLater,
  moveToCart,
  removeSavedItem,
  updateItemNote,
  setPriceAlert
} = cartSlice.actions;

export default cartSlice.reducer;
