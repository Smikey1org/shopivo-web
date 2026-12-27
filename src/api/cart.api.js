
import apiClient from "./axios";

// GET USER CART
export const getCart = async () => {
    const response = await apiClient.get("/cart");
    return response.data.data;
};

// ADD ITEM TO CART
export const addCartItem = async (productId, quantity = 1) => {
    const response = await apiClient.post("/cart/items", {
        productId,
        quantity,
    });

    return response.data.data;
};

// REMOVE ITEM FROM CART
export const removeCartItem = async (productId) => {
    const response = await apiClient.delete(`/cart/items/${productId}`);
    return response.data.data;
};

// CLEAR ALL ITEM FROM CART
export const clearAllCartItem = async (productId) => {
    const response = await apiClient.delete(`/cart/items/all`);
    return response.data.data;
};
