import { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    // Inicializar el carrito desde localStorage o vacío
    const [cart, setCart] = useState(() => {
        try {
            const savedCart = localStorage.getItem('alimop_cart');
            return savedCart ? JSON.parse(savedCart) : [];
        } catch (error) {
            console.error("Error al leer el carrito de localStorage:", error);
            return [];
        }
    });

    // Guardar en localStorage cada vez que el carrito cambia
    useEffect(() => {
        localStorage.setItem('alimop_cart', JSON.stringify(cart));
    }, [cart]);

    // Función para agregar al carrito
    const addToCart = (product, quantity = 1) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.idAlimento === product.idAlimento);
            if (existingItem) {
                // Si ya existe, aumentar la cantidad
                return prevCart.map(item => 
                    item.idAlimento === product.idAlimento 
                        ? { ...item, cantidadCompra: item.cantidadCompra + quantity }
                        : item
                );
            }
            // Si no existe, agregarlo
            return [...prevCart, { ...product, cantidadCompra: quantity }];
        });
    };

    // Función para actualizar la cantidad de un ítem
    const updateQuantity = (idAlimento, newQuantity) => {
        if (newQuantity < 1) return; // Evitar cantidades negativas o cero
        setCart(prevCart => 
            prevCart.map(item => 
                item.idAlimento === idAlimento 
                    ? { ...item, cantidadCompra: newQuantity }
                    : item
            )
        );
    };

    // Función para eliminar del carrito
    const removeFromCart = (idAlimento) => {
        setCart(prevCart => prevCart.filter(item => item.idAlimento !== idAlimento));
    };

    // Función para vaciar el carrito
    const clearCart = () => {
        setCart([]);
    };

    // Calcular el total a pagar
    const cartTotal = cart.reduce((total, item) => total + (parseFloat(item.precio || item.valorUnidad) * item.cantidadCompra), 0);
    
    // Contar total de artículos (para la burbuja del navbar)
    const cartItemCount = cart.reduce((count, item) => count + item.cantidadCompra, 0);

    return (
        <CartContext.Provider value={{
            cart,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart,
            cartTotal,
            cartItemCount
        }}>
            {children}
        </CartContext.Provider>
    );
};
