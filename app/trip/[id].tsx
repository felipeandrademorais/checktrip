import { useLocalSearchParams, useNavigation } from "expo-router";
import { useCallback, useLayoutEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    RefreshControl,
    SectionList,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { ChecklistItemRow } from "@/components/checklist-item-row";
import { NeuButton } from "@/components/ui/neu-button";
import { NeuCard } from "@/components/ui/neu-card";
import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import type { ChecklistCategoryWithItems } from "@/hooks/use-checklist";
import { useChecklist } from "@/hooks/use-checklist";
import { useFlatColors } from "@/hooks/use-flat-styles";
import { useTrip } from "@/hooks/use-trip";
import { useTripRole } from "@/hooks/use-trip-role";
import { useTranslation } from "@/lib/i18n/locale-context";
import { supabase } from "@/lib/supabase";

export default function TripDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const navigation = useNavigation();
    const colors = useFlatColors();
    const { t } = useTranslation();
    const tripId = id ?? null;
    const { trip } = useTrip(tripId);
    const { role } = useTripRole(tripId);
    const {
        categories,
        loading,
        error,
        refetch,
        addCategory,
        toggleItem,
        addItem,
        updateItemName,
        removeItem,
    } = useChecklist(tripId);
    const [addItemCategoryId, setAddItemCategoryId] = useState<string | null>(
        null,
    );
    const [newItemName, setNewItemName] = useState("");
    const [showAddCategory, setShowAddCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");
    const [showSaveAsTemplate, setShowSaveAsTemplate] = useState(false);
    const [saveAsTemplateName, setSaveAsTemplateName] = useState("");
    const [savingAsTemplate, setSavingAsTemplate] = useState(false);

    useLayoutEffect(() => {
        navigation.setOptions({
            title: trip?.name ?? t("tripDetail.title"),
            headerBackTitle: t("tabs.trips"),
            // headerRight:
            //   role === 'OWNER'
            //     ? () => (
            //       <Pressable
            //         onPress={() => setShowSaveAsTemplate(true)}
            //         style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            //       >
            //         <Text style={{ color: colors.primary, fontSize: 16 }}>
            //           {t('tripDetail.saveAsTemplate')}
            //         </Text>
            //       </Pressable>
            //     )
            //     : undefined,
        });
    }, [navigation, trip?.name, t, role, colors.primary]);

    const handleAddItem = useCallback(
        async (categoryId: string) => {
            const trimmed = newItemName.trim();
            if (!trimmed) return;
            try {
                await addItem(categoryId, trimmed);
                setNewItemName("");
                setAddItemCategoryId(null);
            } catch (err: unknown) {
                Alert.alert(
                    t("common.error"),
                    err instanceof Error ? err.message : "",
                );
            }
        },
        [newItemName, addItem, t],
    );

    const handleAddCategory = useCallback(async () => {
        const trimmed = newCategoryName.trim();
        if (!trimmed || !tripId) return;
        try {
            await addCategory(tripId, trimmed);
            setNewCategoryName("");
            setShowAddCategory(false);
        } catch (err: unknown) {
            Alert.alert(
                t("common.error"),
                err instanceof Error ? err.message : "",
            );
        }
    }, [newCategoryName, tripId, addCategory, t]);

    const handleSaveAsTemplate = useCallback(async () => {
        const trimmed = saveAsTemplateName.trim();
        if (!trimmed || !tripId) return;
        setSavingAsTemplate(true);
        try {
            const { error: e } = await supabase.rpc("save_trip_as_template", {
                p_trip_id: tripId,
                p_name: trimmed,
            });
            if (e) throw e;
            setShowSaveAsTemplate(false);
            setSaveAsTemplateName("");
            Alert.alert(t("common.save"), t("templates.savedSuccess"));
        } catch (err: unknown) {
            Alert.alert(
                t("common.error"),
                err instanceof Error ? err.message : "",
            );
        } finally {
            setSavingAsTemplate(false);
        }
    }, [tripId, saveAsTemplateName, t]);

    const sections: {
        title: string;
        data: ChecklistCategoryWithItems["checklist_items"];
        categoryId: string;
    }[] = categories.map((cat) => ({
        title: cat.name,
        data: cat.checklist_items,
        categoryId: cat.id,
    }));

    return (
        <View
            style={[
                localStyles.container,
                { backgroundColor: colors.background },
            ]}
        >
            <Modal
                visible={showSaveAsTemplate}
                transparent
                animationType="fade"
                onRequestClose={() => setShowSaveAsTemplate(false)}
            >
                <Pressable
                    style={[
                        localStyles.modalOverlay,
                        { backgroundColor: colors.overlay },
                    ]}
                    onPress={() => setShowSaveAsTemplate(false)}
                >
                    <Pressable
                        style={[
                            localStyles.modalContent,
                            { backgroundColor: colors.surface },
                        ]}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <Text
                            style={[
                                localStyles.modalTitle,
                                { color: colors.text },
                            ]}
                        >
                            {t("tripDetail.saveAsTemplateTitle")}
                        </Text>
                        <TextInput
                            style={[
                                localStyles.addInputFullWidth,
                                {
                                    color: colors.text,
                                    backgroundColor: colors.background,
                                    borderColor: colors.border,
                                },
                            ]}
                            placeholder={t("templates.templateNamePlaceholder")}
                            placeholderTextColor={colors.textMuted}
                            value={saveAsTemplateName}
                            onChangeText={setSaveAsTemplateName}
                        />
                        <View style={localStyles.modalButtons}>
                            <NeuButton
                                variant="outline"
                                onPress={() => {
                                    setShowSaveAsTemplate(false);
                                    setSaveAsTemplateName("");
                                }}
                                style={localStyles.modalButton}
                            >
                                {t("common.cancel")}
                            </NeuButton>
                            <NeuButton
                                variant="primary"
                                onPress={handleSaveAsTemplate}
                                loading={savingAsTemplate}
                                disabled={
                                    !saveAsTemplateName.trim() ||
                                    savingAsTemplate
                                }
                                style={localStyles.modalButton}
                            >
                                {t("common.save")}
                            </NeuButton>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>

            {/* Error State */}
            {error && (
                <NeuCard style={localStyles.errorCard}>
                    <Text
                        style={[
                            localStyles.errorText,
                            { color: colors.danger },
                        ]}
                    >
                        {error instanceof Error ? error.message : String(error)}
                    </Text>
                </NeuCard>
            )}

            {/* Loading State */}
            {loading && categories.length === 0 ? (
                <View style={localStyles.centered}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <SectionList
                    sections={sections}
                    keyExtractor={(item) => item.id}
                    contentInsetAdjustmentBehavior="automatic"
                    contentContainerStyle={localStyles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={loading && categories.length > 0}
                            onRefresh={refetch}
                            tintColor={colors.primary}
                        />
                    }
                    renderSectionHeader={({ section }) => (
                        <View style={localStyles.sectionHeader}>
                            <NeuCard style={localStyles.sectionCard}>
                                <View style={localStyles.sectionTitleRow}>
                                    <Text
                                        style={[
                                            localStyles.sectionTitle,
                                            { color: colors.text },
                                        ]}
                                    >
                                        {section.title}
                                    </Text>
                                    <View
                                        style={[
                                            localStyles.countBadge,
                                            {
                                                backgroundColor:
                                                    colors.primarySoft,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                localStyles.countText,
                                                { color: colors.primary },
                                            ]}
                                        >
                                            {
                                                section.data.filter(
                                                    (i) => i.completed,
                                                ).length
                                            }
                                            /{section.data.length}
                                        </Text>
                                    </View>
                                </View>

                                {/* Add Item Row */}
                                {addItemCategoryId === section.categoryId ? (
                                    <View style={localStyles.addItemColumn}>
                                        <TextInput
                                            style={[
                                                localStyles.addInputFullWidth,
                                                {
                                                    color: colors.text,
                                                    backgroundColor:
                                                        colors.surface,
                                                    borderColor: colors.primary,
                                                },
                                            ]}
                                            placeholder={t(
                                                "tripDetail.itemNamePlaceholder",
                                            )}
                                            placeholderTextColor={
                                                colors.textMuted
                                            }
                                            value={newItemName}
                                            onChangeText={setNewItemName}
                                            onSubmitEditing={() =>
                                                handleAddItem(
                                                    section.categoryId,
                                                )
                                            }
                                            autoFocus
                                        />
                                        <View
                                            style={
                                                localStyles.addCategoryButtonsRow
                                            }
                                        >
                                            <Pressable
                                                onPress={() => {
                                                    setAddItemCategoryId(null);
                                                    setNewItemName("");
                                                }}
                                                style={localStyles.cancelButton}
                                            >
                                                <Text
                                                    style={{
                                                        color: colors.textSecondary,
                                                    }}
                                                >
                                                    {t("common.cancel")}
                                                </Text>
                                            </Pressable>
                                            <NeuButton
                                                variant="primary"
                                                onPress={() =>
                                                    handleAddItem(
                                                        section.categoryId,
                                                    )
                                                }
                                            >
                                                {t("common.add")}
                                            </NeuButton>
                                        </View>
                                    </View>
                                ) : (
                                    <Pressable
                                        onPress={() =>
                                            setAddItemCategoryId(
                                                section.categoryId,
                                            )
                                        }
                                        style={localStyles.addItemButton}
                                    >
                                        <Text
                                            style={[
                                                localStyles.addItemButtonText,
                                                { color: colors.primary },
                                            ]}
                                        >
                                            + {t("tripDetail.addItem")}
                                        </Text>
                                    </Pressable>
                                )}
                            </NeuCard>
                        </View>
                    )}
                    renderItem={({ item }) => (
                        <ChecklistItemRow
                            id={item.id}
                            name={item.name}
                            completed={item.completed}
                            onToggle={toggleItem}
                            onUpdateName={updateItemName}
                            onRemove={removeItem}
                        />
                    )}
                    ListEmptyComponent={
                        categories.length === 0 ? (
                            <NeuCard style={localStyles.emptyCard}>
                                {/* <FontAwesome6
                                    name="clipboard-list"
                                    size={32}
                                    color={colors.textSecondary}
                                /> */}
                                <Text
                                    style={[
                                        localStyles.emptyTitle,
                                        { color: colors.text },
                                    ]}
                                >
                                    {t("tripDetail.noItemsYet")}
                                </Text>
                                <Text
                                    style={[
                                        localStyles.emptySubtitle,
                                        { color: colors.textSecondary },
                                    ]}
                                >
                                    {t("tripDetail.noItemsSubtitle")}
                                </Text>
                                {showAddCategory ? (
                                    <View style={localStyles.addCategoryColumn}>
                                        <TextInput
                                            style={[
                                                localStyles.addInputFullWidth,
                                                {
                                                    color: colors.text,
                                                    backgroundColor:
                                                        colors.surface,
                                                    borderColor: colors.primary,
                                                },
                                            ]}
                                            placeholder={t(
                                                "tripDetail.categoryNamePlaceholder",
                                            )}
                                            placeholderTextColor={
                                                colors.textMuted
                                            }
                                            value={newCategoryName}
                                            onChangeText={setNewCategoryName}
                                            onSubmitEditing={handleAddCategory}
                                            autoFocus
                                        />
                                        <View
                                            style={
                                                localStyles.addCategoryButtonsRow
                                            }
                                        >
                                            <Pressable
                                                onPress={() => {
                                                    setShowAddCategory(false);
                                                    setNewCategoryName("");
                                                }}
                                                style={localStyles.cancelButton}
                                            >
                                                <Text
                                                    style={{
                                                        color: colors.textSecondary,
                                                    }}
                                                >
                                                    {t("common.cancel")}
                                                </Text>
                                            </Pressable>
                                            <NeuButton
                                                variant="primary"
                                                onPress={handleAddCategory}
                                                disabled={
                                                    !newCategoryName.trim()
                                                }
                                            >
                                                {t("common.add")}
                                            </NeuButton>
                                        </View>
                                    </View>
                                ) : (
                                    <NeuButton
                                        variant="primary"
                                        onPress={() => setShowAddCategory(true)}
                                        style={
                                            localStyles.addFirstCategoryButton
                                        }
                                    >
                                        {t("tripDetail.addFirstCategory")}
                                    </NeuButton>
                                )}
                            </NeuCard>
                        ) : null
                    }
                    ListFooterComponent={
                        categories.length > 0 ? (
                            <View style={localStyles.footer}>
                                {showAddCategory ? (
                                    <NeuCard
                                        style={localStyles.addCategoryCard}
                                    >
                                        <View
                                            style={
                                                localStyles.addCategoryColumn
                                            }
                                        >
                                            <TextInput
                                                style={[
                                                    localStyles.addInputFullWidth,
                                                    {
                                                        color: colors.text,
                                                        backgroundColor:
                                                            colors.surface,
                                                        borderColor:
                                                            colors.primary,
                                                    },
                                                ]}
                                                placeholder={t(
                                                    "tripDetail.categoryNamePlaceholder",
                                                )}
                                                placeholderTextColor={
                                                    colors.textMuted
                                                }
                                                value={newCategoryName}
                                                onChangeText={
                                                    setNewCategoryName
                                                }
                                                onSubmitEditing={
                                                    handleAddCategory
                                                }
                                                autoFocus
                                            />
                                            <View
                                                style={
                                                    localStyles.addCategoryButtonsRow
                                                }
                                            >
                                                <Pressable
                                                    onPress={() => {
                                                        setShowAddCategory(
                                                            false,
                                                        );
                                                        setNewCategoryName("");
                                                    }}
                                                    style={
                                                        localStyles.cancelButton
                                                    }
                                                >
                                                    <Text
                                                        style={{
                                                            color: colors.textSecondary,
                                                        }}
                                                    >
                                                        {t("common.cancel")}
                                                    </Text>
                                                </Pressable>
                                                <NeuButton
                                                    variant="primary"
                                                    onPress={handleAddCategory}
                                                    disabled={
                                                        !newCategoryName.trim()
                                                    }
                                                >
                                                    {t("common.add")}
                                                </NeuButton>
                                            </View>
                                        </View>
                                    </NeuCard>
                                ) : (
                                    <Pressable
                                        onPress={() => setShowAddCategory(true)}
                                        style={localStyles.addCategoryButton}
                                    >
                                        <Text
                                            style={[
                                                localStyles.addItemButtonText,
                                                { color: colors.primary },
                                            ]}
                                        >
                                            + {t("tripDetail.addCategory")}
                                        </Text>
                                    </Pressable>
                                )}
                            </View>
                        ) : null
                    }
                />
            )}
        </View>
    );
}

const localStyles = StyleSheet.create({
    container: {
        flex: 1,
    },
    errorCard: {
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    errorText: {
        fontSize: Typography.sizes.sm,
        textAlign: "center",
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    listContent: {
        paddingBottom: Spacing["3xl"],
    },
    sectionHeader: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.sm,
    },
    sectionCard: {
        gap: Spacing.md,
        padding: Spacing.lg,
    },
    sectionTitleRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    sectionTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: Typography.weights.semibold,
    },
    countBadge: {
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.sm,
        borderRadius: BorderRadius.full,
    },
    countText: {
        fontSize: Typography.sizes.xs,
        fontWeight: Typography.weights.bold,
    },
    addItemColumn: {
        flexDirection: "column",
        gap: Spacing.md,
        marginTop: Spacing.md,
        width: "100%",
    },
    addRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
        marginTop: Spacing.md,
    },
    addInput: {
        flex: 1,
        borderWidth: 2,
        borderRadius: BorderRadius.md,
        fontSize: Typography.sizes.md,
    },
    cancelButton: {
        padding: Spacing.sm,
    },
    addItemButton: {
        paddingVertical: Spacing.md,
        alignSelf: "flex-end",
    },
    addItemButtonText: {
        fontSize: Typography.sizes.md,
        fontWeight: Typography.weights.medium,
    },
    emptyCard: {
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.xl,
        alignItems: "center",
        paddingVertical: Spacing["2xl"],
        gap: Spacing.md,
    },
    emptyTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: Typography.weights.semibold,
    },
    emptySubtitle: {
        fontSize: Typography.sizes.md,
        textAlign: "center",
    },
    addFirstCategoryButton: {
        marginTop: Spacing.md,
        alignSelf: "flex-end",
    },
    addCategoryColumn: {
        flexDirection: "column",
        gap: Spacing.md,
        marginTop: Spacing.md,
        width: "100%",
    },
    addInputFullWidth: {
        alignSelf: "stretch",
        borderWidth: 2,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        fontSize: Typography.sizes.md,
    },
    addCategoryButtonsRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: Spacing.md,
    },
    addCategoryCard: {
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.md,
    },
    footer: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing["3xl"],
    },
    addCategoryButton: {
        paddingVertical: Spacing.md,
        alignSelf: "flex-end",
    },
    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: Spacing.xl,
    },
    modalContent: {
        width: "100%",
        maxWidth: 340,
        borderRadius: BorderRadius.lg,
        padding: Spacing.xl,
        gap: Spacing.lg,
    },
    modalTitle: {
        fontSize: Typography.sizes.lg,
        fontWeight: Typography.weights.semibold,
    },
    modalButtons: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: Spacing.md,
    },
    modalButton: {
        flex: 1,
    },
});
