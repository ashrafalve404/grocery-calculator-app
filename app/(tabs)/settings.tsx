import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ScrollView,
    SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { useGrocery } from '../../context/GroceryContext';

export default function SettingsScreen() {
    const { items, importItems, clearItems } = useGrocery();

    const handleExport = async () => {
        if (items.length === 0) {
            Alert.alert('Export Error', 'Your list is empty. Add some items first!');
            return;
        }

        try {
            const jsonString = JSON.stringify(items, null, 2);
            // @ts-ignore
            const fileUri = FileSystem.documentDirectory + 'grocery_data.json';

            await FileSystem.writeAsStringAsync(fileUri, jsonString, {
                encoding: 'utf8',
            });

            const isAvailable = await Sharing.isAvailableAsync();
            if (isAvailable) {
                await Sharing.shareAsync(fileUri, {
                    mimeType: 'application/json',
                    dialogTitle: 'Export Grocery List'
                });
            } else {
                await Clipboard.setStringAsync(jsonString);
                Alert.alert('Copied', 'Sharing is unavailable. JSON copied to clipboard.');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Export Failed', 'An error occurred while exporting data.');
        }
    };

    const handleImport = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'application/json',
                copyToCacheDirectory: true,
            });

            if (result.canceled) return;

            const fileUri = result.assets[0].uri;
            const content = await FileSystem.readAsStringAsync(fileUri);
            let parsedData;

            try {
                parsedData = JSON.parse(content);
            } catch (e) {
                Alert.alert('Invalid Format', 'This file is not a valid JSON.');
                return;
            }

            if (Array.isArray(parsedData)) {
                // Basic validation of item structure
                const isValid = parsedData.every(item =>
                    item && typeof item === 'object' && 'name' in item && 'price' in item
                );

                if (!isValid) {
                    Alert.alert('Invalid Data', 'The JSON structure does not match the expected grocery list format.');
                    return;
                }

                Alert.alert(
                    'Confirm Import',
                    `Found ${parsedData.length} items. This will replace your current list. Continue?`,
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Import',
                            onPress: () => {
                                const success = importItems(parsedData);
                                if (success) {
                                    Alert.alert('Success', 'Data imported successfully!');
                                } else {
                                    Alert.alert('Error', 'Failed to update list.');
                                }
                            }
                        },
                    ]
                );
            } else {
                Alert.alert('Invalid File', 'The selected file is not a valid list array.');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Import Failed', 'Please select a valid JSON file.');
        }
    };

    const handleClearAll = () => {
        Alert.alert(
            'Clear All Data',
            'Are you sure you want to delete all items? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: () => clearItems()
                },
            ]
        );
    };

    const handleShareApp = async () => {
        try {
            await Sharing.shareAsync('https://expo.dev/artifacts/grocery-calculator', {
                dialogTitle: 'Share Grocery Calculator'
            });
        } catch (error) {
            Alert.alert('Share', 'Copy this link: https://expo.dev/artifacts/grocery-calculator');
        }
    };

    const handleContactSupport = () => {
        Linking.openURL('mailto:support@groceryapp.com?subject=Feedback');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Settings</Text>
                <Text style={styles.subtitle}>Manage your data and preferences</Text>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Data Management</Text>

                    <TouchableOpacity style={styles.settingCard} onPress={handleExport}>
                        <View style={styles.iconContainer}>
                            <Ionicons name="download-outline" size={24} color="#2e7d32" />
                        </View>
                        <View style={styles.settingInfo}>
                            <Text style={styles.settingLabel}>Export Data</Text>
                            <Text style={styles.settingDescription}>Save list as JSON file</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.settingCard} onPress={handleImport}>
                        <View style={[styles.iconContainer, { backgroundColor: '#e8f5e9' }]}>
                            <Ionicons name="cloud-upload-outline" size={24} color="#2e7d32" />
                        </View>
                        <View style={styles.settingInfo}>
                            <Text style={styles.settingLabel}>Import Data</Text>
                            <Text style={styles.settingDescription}>Load list from JSON file</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.settingCard} onPress={handleClearAll}>
                        <View style={[styles.iconContainer, { backgroundColor: '#ffebee' }]}>
                            <Ionicons name="trash-outline" size={24} color="#d32f2f" />
                        </View>
                        <View style={styles.settingInfo}>
                            <Text style={styles.settingLabel}>Clear All</Text>
                            <Text style={styles.settingDescription}>Empty your shopping list</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>App & Support</Text>

                    <TouchableOpacity style={styles.settingCard} onPress={handleShareApp}>
                        <View style={[styles.iconContainer, { backgroundColor: '#e3f2fd' }]}>
                            <Ionicons name="share-social-outline" size={24} color="#1976d2" />
                        </View>
                        <View style={styles.settingInfo}>
                            <Text style={styles.settingLabel}>Share App</Text>
                            <Text style={styles.settingDescription}>Tell your friends about the app</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.settingCard} onPress={handleContactSupport}>
                        <View style={[styles.iconContainer, { backgroundColor: '#fff3e0' }]}>
                            <Ionicons name="mail-outline" size={24} color="#f57c00" />
                        </View>
                        <View style={styles.settingInfo}>
                            <Text style={styles.settingLabel}>Contact Support</Text>
                            <Text style={styles.settingDescription}>Send us your feedback</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <View style={styles.aboutCard}>
                        <View style={styles.aboutRow}>
                            <Text style={styles.aboutLabel}>Version</Text>
                            <Text style={styles.aboutValue}>1.5.0</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 24,
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#1a1a1a',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#adb5bd',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
        marginLeft: 8,
    },
    settingCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#f1f3f5',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    settingInfo: {
        flex: 1,
    },
    settingLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    settingDescription: {
        fontSize: 12,
        color: '#868e96',
        marginTop: 2,
    },
    aboutCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    aboutRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    aboutLabel: {
        fontSize: 14,
        color: '#666',
    },
    aboutValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1a1a1a',
    },
});
