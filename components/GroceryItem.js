import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * GroceryItem Component
 * Displays a single grocery item with inline editing capability
 * Allows updating name and price, and deleting the item
 */
export default function GroceryItem({ item, onUpdate, onDelete }) {
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(item.name);
    const [editPrice, setEditPrice] = useState(item.price.toString());
    const [editQuantity, setEditQuantity] = useState(item.quantity.toString());

    // Handle save on blur - update the item
    const handleSave = () => {
        const price = parseFloat(editPrice) || 0;
        const quantity = parseInt(editQuantity) || 1;
        if (editName.trim()) {
            onUpdate(item.id, editName.trim(), price, quantity);
        } else {
            // Reset to original values if invalid
            setEditName(item.name);
            setEditPrice(item.price.toString());
            setEditQuantity(item.quantity.toString());
        }
        setIsEditing(false);
    };

    const handleQuantityChange = (newQty) => {
        if (newQty < 1) return;
        onUpdate(item.id, item.name, item.price, newQty);
        setEditQuantity(newQty.toString());
    };

    // Handle delete button press
    const handleDelete = () => {
        onDelete(item.id);
    };

    // Toggle edit mode
    const toggleEdit = () => {
        if (isEditing) {
            handleSave();
        } else {
            setIsEditing(true);
        }
    };

    const itemTotal = item.price * item.quantity;

    return (
        <View style={styles.container}>
            {isEditing ? (
                // Edit Mode - Inline editable fields
                <View style={styles.editOuterContainer}>
                    <View style={styles.editRow}>
                        <TextInput
                            style={styles.nameInput}
                            value={editName}
                            onChangeText={setEditName}
                            placeholder="Item name"
                            placeholderTextColor="#999"
                            autoFocus
                        />
                    </View>
                    <View style={styles.editControlsRow}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Price</Text>
                            <TextInput
                                style={styles.smallInput}
                                value={editPrice}
                                onChangeText={setEditPrice}
                                placeholder="0.00"
                                placeholderTextColor="#999"
                                keyboardType="numeric"
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Qty</Text>
                            <TextInput
                                style={styles.smallInput}
                                value={editQuantity}
                                onChangeText={setEditQuantity}
                                placeholder="1"
                                placeholderTextColor="#999"
                                keyboardType="numeric"
                            />
                        </View>
                        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                            <Ionicons name="checkmark-circle" size={28} color="#2e7d32" />
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                // Display Mode
                <View style={styles.displayContainer}>
                    <TouchableOpacity
                        style={styles.itemInfo}
                        onPress={toggleEdit}
                        activeOpacity={0.7}
                    >
                        <View style={styles.nameColumn}>
                            <Text style={styles.itemName}>{item.name}</Text>
                            <Text style={styles.itemTotal}>৳ {itemTotal.toFixed(2)}</Text>
                        </View>

                        <View style={styles.detailsColumn}>
                            <Text style={styles.pricePerItem}>৳ {item.price.toFixed(2)} / ea</Text>
                            <View style={styles.quantityControls}>
                                <TouchableOpacity
                                    onPress={() => handleQuantityChange(item.quantity - 1)}
                                    style={styles.qtyBtn}
                                >
                                    <Ionicons name="remove-circle-outline" size={24} color="#666" />
                                </TouchableOpacity>
                                <Text style={styles.quantityText}>{item.quantity}</Text>
                                <TouchableOpacity
                                    onPress={() => handleQuantityChange(item.quantity + 1)}
                                    style={styles.qtyBtn}
                                >
                                    <Ionicons name="add-circle-outline" size={24} color="#666" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Delete Button */}
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={handleDelete}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="trash-outline" size={22} color="#ff4444" />
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginHorizontal: 16,
        marginVertical: 8,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    displayContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    nameColumn: {
        flex: 1.5,
    },
    itemName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    itemTotal: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2e7d32',
    },
    detailsColumn: {
        flex: 1,
        alignItems: 'flex-end',
        marginRight: 10,
    },
    pricePerItem: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 20,
        paddingHorizontal: 4,
    },
    qtyBtn: {
        padding: 4,
    },
    quantityText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginHorizontal: 8,
        minWidth: 20,
        textAlign: 'center',
    },
    deleteButton: {
        padding: 10,
        borderRadius: 12,
        backgroundColor: '#fff0f0',
    },
    editOuterContainer: {
        gap: 12,
    },
    editRow: {
        flexDirection: 'row',
    },
    nameInput: {
        flex: 1,
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        backgroundColor: '#f9f9f9',
        borderRadius: 8,
        padding: 10,
    },
    editControlsRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 12,
    },
    inputGroup: {
        flex: 1,
    },
    inputLabel: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    smallInput: {
        height: 40,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
        borderRadius: 8,
        paddingHorizontal: 10,
        color: '#333',
    },
    saveButton: {
        paddingBottom: 4,
    }
});

