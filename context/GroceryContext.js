import React, { createContext, useState, useContext, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';

const GroceryContext = createContext();

export const useGrocery = () => useContext(GroceryContext);

export const GroceryProvider = ({ children }) => {
    const [items, setItems] = useState([]);

    const generateId = () => {
        return Date.now().toString() + Math.random().toString(36).substr(2, 9);
    };

    const addItem = useCallback((name, price = 0, quantity = 1) => {
        const newItem = {
            id: generateId(),
            name,
            price: parseFloat(price) || 0,
            quantity: parseInt(quantity) || 1,
        };
        setItems(prev => [...prev, newItem]);
    }, []);

    const updateItem = useCallback((id, name, price, quantity) => {
        setItems(prev =>
            prev.map(item =>
                item.id === id ? { ...item, name, price, quantity } : item
            )
        );
    }, []);

    const deleteItem = useCallback((id) => {
        setItems(prev => prev.filter(item => item.id !== id));
    }, []);

    const clearItems = useCallback(() => {
        setItems([]);
    }, []);

    const importItems = useCallback((newItems) => {
        if (Array.isArray(newItems)) {
            setItems(newItems);
            return true;
        }
        return false;
    }, []);

    const total = useMemo(() => {
        return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }, [items]);

    const value = {
        items,
        total,
        addItem,
        updateItem,
        deleteItem,
        clearItems,
        importItems,
    };

    return (
        <GroceryContext.Provider value={value}>
            {children}
        </GroceryContext.Provider>
    );
};
