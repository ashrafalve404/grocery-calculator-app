import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    Alert,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GroceryItem from '../../components/GroceryItem';
import { useGrocery } from '../../context/GroceryContext';

export default function CalculatorScreen() {
    const { items, total, addItem, updateItem, deleteItem } = useGrocery();
    const [itemName, setItemName] = useState('');
    const [itemPrice, setItemPrice] = useState('');

    const validateInput = useCallback(() => {
        if (!itemName.trim()) {
            Alert.alert('Validation Error', 'Please enter an item name');
            return false;
        }
        if (itemPrice.trim()) {
            const price = parseFloat(itemPrice);
            if (isNaN(price) || price < 0) {
                Alert.alert('Validation Error', 'Price must be a valid number');
                return false;
            }
        }
        return true;
    }, [itemName, itemPrice]);

    const handleAddItem = useCallback(() => {
        if (!validateInput()) return;

        const names = itemName.split(',').map(n => n.trim()).filter(n => n.length > 0);

        if (names.length > 1) {
            // Bulk add
            names.forEach(name => {
                addItem(name, 0, 1);
            });
            Alert.alert('Bulk Add', `Added ${names.length} items to your list!`);
        } else {
            // Single add with price
            addItem(itemName.trim(), itemPrice.trim() ? parseFloat(itemPrice) : 0, 1);
        }

        setItemName('');
        setItemPrice('');
    }, [itemName, itemPrice, validateInput, addItem]);

    const renderItem = useCallback(({ item }: { item: any }) => (
        <GroceryItem
            item={item}
            onUpdate={updateItem}
            onDelete={deleteItem}
        />
    ), [updateItem, deleteItem]);

    const renderEmptyList = () => (
        <View style={styles.emptyContainer}>
            <Ionicons name="cart-outline" size={80} color="#e0e0e0" />
            <Text style={styles.emptyText}>Shopping list is empty</Text>
            <Text style={styles.emptySubtext}>Add items by name first, then update prices!</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={styles.keyboardAvoid}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Grocery Calculator</Text>
                    <Text style={styles.subtitle}>Dynamic List Tracker</Text>
                </View>

                <View style={styles.inputCard}>
                    <View style={styles.inputRow}>
                        <TextInput
                            style={styles.nameInput}
                            value={itemName}
                            onChangeText={setItemName}
                            placeholder="Add item name..."
                            placeholderTextColor="#aaa"
                        />
                        <TextInput
                            style={styles.priceInput}
                            value={itemPrice}
                            onChangeText={setItemPrice}
                            placeholder="Price"
                            placeholderTextColor="#aaa"
                            keyboardType="numeric"
                        />
                    </View>
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={handleAddItem}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={24} color="#fff" />
                        <Text style={styles.addButtonText}>Add to List</Text>
                    </TouchableOpacity>
                </View>

                <FlatList
                    data={items}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={items.length === 0 ? styles.emptyList : styles.listContent}
                    ListEmptyComponent={renderEmptyList}
                    showsVerticalScrollIndicator={false}
                />

                <View style={styles.footer}>
                    <View style={styles.footerContent}>
                        <View>
                            <Text style={styles.totalLabel}>Total Summary</Text>
                            <Text style={styles.itemCountText}>{items.length} focus items</Text>
                        </View>
                        <Text style={styles.totalValue}>৳ {total.toFixed(2)}</Text>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    keyboardAvoid: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 16,
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#1a1a1a',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        color: '#2e7d32',
        fontWeight: '600',
        marginTop: 2,
    },
    inputCard: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginTop: 12,
        marginBottom: 8,
        padding: 16,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    inputRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
    nameInput: {
        flex: 1,
        height: 50,
        backgroundColor: '#f1f3f5',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#333',
    },
    priceInput: {
        width: 100,
        height: 50,
        backgroundColor: '#f1f3f5',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#333',
        textAlign: 'right',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2e7d32',
        borderRadius: 12,
        height: 50,
        gap: 8,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    listContent: {
        paddingTop: 8,
        paddingBottom: 120,
    },
    emptyList: {
        flex: 1,
        justifyContent: 'center',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#495057',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#adb5bd',
        textAlign: 'center',
        paddingHorizontal: 40,
        marginTop: 8,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    footerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    totalLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#868e96',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    itemCountText: {
        fontSize: 12,
        color: '#adb5bd',
        marginTop: 2,
    },
    totalValue: {
        fontSize: 32,
        fontWeight: '800',
        color: '#2e7d32',
    },
});
