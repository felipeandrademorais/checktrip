import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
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

import { NeuButton } from "@/components/ui/neu-button";
import { NeuCard } from "@/components/ui/neu-card";
import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/hooks/use-auth";
import { useFlatColors } from "@/hooks/use-flat-styles";
import type { TemplateCategoryWithItems } from "@/hooks/use-template";
import { useTemplate } from "@/hooks/use-template";
import { useTranslation } from "@/lib/i18n/locale-context";
import { supabase } from "@/lib/supabase";

export default function TemplateEditorScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const navigation = useNavigation();
    const colors = useFlatColors();
    const { t } = useTranslation();
    const { session } = useAuth();
    const templateId = id ?? null;
    const {
        template,
        loading,
        error,
        refetch,
        addCategory,
        addItem,
        removeItem,
        removeCategory,
    } = useTemplate(templateId);

    const [addItemCategoryId, setAddItemCategoryId] = useState<string | null>(
        null,
    );
    const [newItemName, setNewItemName] = useState("");
    const [showAddCategory, setShowAddCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");
    const [shareEmail, setShareEmail] = useState("");
    const [showShare, setShowShare] = useState(false);
    const [sharing, setSharing] = useState(false);

    const isOwner = template?.owner_id === session?.user?.id;

    useLayoutEffect(() => {
        navigation.setOptions({
            title: template?.name ?? t("templates.editTemplate"),
            headerBackTitle: t("templates.title"),
            headerRight: isOwner
                ? () => (
                      <Pressable
                          onPress={() => setShowShare(true)}
                          style={({ pressed }) => [
                              { opacity: pressed ? 0.7 : 1 },
                          ]}
                      >
                          <Text style={{ color: colors.primary, fontSize: 16 }}>
                              {t("templates.shareTemplate")}
                          </Text>
                      </Pressable>
                  )
                : undefined,
        });
    }, [navigation, template?.name, t, isOwner, colors.primary]);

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
        if (!trimmed || !templateId) return;
        try {
            await addCategory(trimmed);
            setNewCategoryName("");
            setShowAddCategory(false);
        } catch (err: unknown) {
            Alert.alert(
                t("common.error"),
                err instanceof Error ? err.message : "",
            );
        }
    }, [newCategoryName, templateId, addCategory, t]);

    const handleShare = useCallback(async () => {
        const email = shareEmail.trim();
        if (!email || !templateId) return;
        setSharing(true);
        try {
            await supabase.rpc("share_template_by_email", {
                p_template_id: templateId,
                p_email: email,
            });
            setShowShare(false);
            setShareEmail("");
            Alert.alert(t("common.share"), t("templates.shareSuccess"));
        } catch (err: unknown) {
            const msg =
                err instanceof Error
                    ? err.message
                    : t("templates.userNotFound");
            Alert.alert(t("common.error"), msg);
        } finally {
            setSharing(false);
        }
    }, [shareEmail, templateId, t]);

    const handleRemoveItem = useCallback(
        (itemId: string, itemName: string) => {
            Alert.alert(t("common.delete"), `"${itemName}"?`, [
                { text: t("common.cancel"), style: "cancel" },
                {
                    text: t("common.delete"),
                    style: "destructive",
                    onPress: () => removeItem(itemId),
                },
            ]);
        },
        [removeItem, t],
    );

    const handleRemoveCategory = useCallback(
        (categoryId: string, categoryName: string) => {
            Alert.alert(t("common.delete"), `"${categoryName}"?`, [
                { text: t("common.cancel"), style: "cancel" },
                {
                    text: t("common.delete"),
                    style: "destructive",
                    onPress: () => removeCategory(categoryId),
                },
            ]);
        },
        [removeCategory, t],
    );

    const sections: {
        title: string;
        data: TemplateCategoryWithItems["template_items"];
        categoryId: string;
    }[] =
        template?.template_categories.map((cat) => ({
            title: cat.name,
            data: cat.template_items,
            categoryId: cat.id,
        })) ?? [];

    if (!templateId) {
        return (
            <View
                style={[
                    styles.container,
                    { backgroundColor: colors.background },
                ]}
            >
                <Text
                    style={[styles.errorText, { color: colors.textSecondary }]}
                >
                    {t("common.error")}
                </Text>
            </View>
        );
    }

    if (!loading && !template) {
        return (
            <View
                style={[
                    styles.container,
                    styles.centered,
                    { backgroundColor: colors.background },
                ]}
            >
                <Text
                    style={[styles.errorText, { color: colors.textSecondary }]}
                >
                    {t("templates.userNotFound")}
                </Text>
            </View>
        );
    }

    return (
        <View
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <Modal
                visible={showShare}
                transparent
                animationType="fade"
                onRequestClose={() => setShowShare(false)}
            >
                <Pressable
                    style={[
                        styles.modalOverlay,
                        { backgroundColor: colors.overlay },
                    ]}
                    onPress={() => setShowShare(false)}
                >
                    <Pressable
                        style={[
                            styles.modalContent,
                            { backgroundColor: colors.surface },
                        ]}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <Text
                            style={[styles.modalTitle, { color: colors.text }]}
                        >
                            {t("templates.shareTemplate")}
                        </Text>
                        <TextInput
                            style={[
                                styles.input,
                                {
                                    color: colors.text,
                                    backgroundColor: colors.background,
                                    borderColor: colors.border,
                                },
                            ]}
                            placeholder={t("templates.sharePlaceholder")}
                            placeholderTextColor={colors.textMuted}
                            value={shareEmail}
                            onChangeText={setShareEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <View style={styles.modalButtons}>
                            <NeuButton
                                variant="outline"
                                onPress={() => {
                                    setShowShare(false);
                                    setShareEmail("");
                                }}
                                style={styles.modalButton}
                            >
                                {t("common.cancel")}
                            </NeuButton>
                            <NeuButton
                                variant="primary"
                                onPress={handleShare}
                                loading={sharing}
                                disabled={!shareEmail.trim() || sharing}
                                style={styles.modalButton}
                            >
                                {t("common.share")}
                            </NeuButton>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>

            {error && (
                <NeuCard style={styles.errorCard}>
                    <Text style={[styles.errorText, { color: colors.danger }]}>
                        {error.message}
                    </Text>
                </NeuCard>
            )}

            {loading && !template ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <SectionList
                    sections={sections}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={
                                loading &&
                                (template?.template_categories.length ?? 0) > 0
                            }
                            onRefresh={refetch}
                            tintColor={colors.primary}
                        />
                    }
                    renderSectionHeader={({ section }) => (
                        <View style={styles.sectionHeader}>
                            <NeuCard style={styles.sectionCard}>
                                <View style={styles.sectionTitleRow}>
                                    <Text
                                        style={[
                                            styles.sectionTitle,
                                            { color: colors.text },
                                        ]}
                                    >
                                        {section.title}
                                    </Text>
                                    {isOwner && (
                                        <Pressable
                                            onPress={() =>
                                                handleRemoveCategory(
                                                    section.categoryId,
                                                    section.title,
                                                )
                                            }
                                            hitSlop={8}
                                        >
                                            <FontAwesome6
                                                name="trash"
                                                size={18}
                                                color={colors.danger}
                                            />
                                        </Pressable>
                                    )}
                                </View>
                                {isOwner && (
                                    <>
                                        {addItemCategoryId ===
                                        section.categoryId ? (
                                            <View style={styles.addItemColumn}>
                                                <TextInput
                                                    style={[
                                                        styles.addInputFullWidth,
                                                        {
                                                            color: colors.text,
                                                            backgroundColor:
                                                                colors.surface,
                                                            borderColor:
                                                                colors.primary,
                                                        },
                                                    ]}
                                                    placeholder={t(
                                                        "tripDetail.itemNamePlaceholder",
                                                    )}
                                                    placeholderTextColor={
                                                        colors.textMuted
                                                    }
                                                    value={newItemName}
                                                    onChangeText={
                                                        setNewItemName
                                                    }
                                                    onSubmitEditing={() =>
                                                        handleAddItem(
                                                            section.categoryId,
                                                        )
                                                    }
                                                    autoFocus
                                                />
                                                <View
                                                    style={
                                                        styles.addCategoryButtonsRow
                                                    }
                                                >
                                                    <Pressable
                                                        onPress={() => {
                                                            setAddItemCategoryId(
                                                                null,
                                                            );
                                                            setNewItemName("");
                                                        }}
                                                        style={
                                                            styles.cancelButton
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
                                                style={styles.addItemButton}
                                            >
                                                <Text
                                                    style={[
                                                        styles.addItemButtonText,
                                                        {
                                                            color: colors.primary,
                                                        },
                                                    ]}
                                                >
                                                    + {t("tripDetail.addItem")}
                                                </Text>
                                            </Pressable>
                                        )}
                                    </>
                                )}
                            </NeuCard>
                        </View>
                    )}
                    renderItem={({ item, section }) => (
                        <View style={styles.itemRow}>
                            <Text
                                style={[
                                    styles.itemName,
                                    { color: colors.text },
                                ]}
                                numberOfLines={1}
                            >
                                {item.name}
                            </Text>
                            {isOwner && (
                                <Pressable
                                    onPress={() =>
                                        handleRemoveItem(item.id, item.name)
                                    }
                                    hitSlop={8}
                                >
                                    <FontAwesome6
                                        name="trash"
                                        size={16}
                                        color={colors.textMuted}
                                    />
                                </Pressable>
                            )}
                        </View>
                    )}
                    ListEmptyComponent={
                        !template ||
                        template.template_categories.length === 0 ? (
                            <NeuCard style={styles.emptyCard}>
                                {/* <Text
                                    style={[
                                        styles.emptyTitle,
                                        { color: colors.text },
                                    ]}
                                >
                                    {t("tripDetail.noItemsYet")}
                                </Text> */}
                                <Text
                                    style={[
                                        styles.emptySubtitle,
                                        { color: colors.textSecondary },
                                    ]}
                                >
                                    {t("tripDetail.noItemsSubtitle")}
                                </Text>
                                {isOwner &&
                                    (showAddCategory ? (
                                        <View style={styles.addCategoryColumn}>
                                            <TextInput
                                                style={[
                                                    styles.addInputFullWidth,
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
                                                    styles.addCategoryButtonsRow
                                                }
                                            >
                                                <Pressable
                                                    onPress={() => {
                                                        setShowAddCategory(
                                                            false,
                                                        );
                                                        setNewCategoryName("");
                                                    }}
                                                    style={styles.cancelButton}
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
                                            onPress={() =>
                                                setShowAddCategory(true)
                                            }
                                            style={
                                                styles.addFirstCategoryButton
                                            }
                                        >
                                            {t("tripDetail.addFirstCategory")}
                                        </NeuButton>
                                    ))}
                            </NeuCard>
                        ) : null
                    }
                    ListFooterComponent={
                        isOwner &&
                        (template?.template_categories.length ?? 0) > 0 ? (
                            <View style={styles.footer}>
                                {showAddCategory ? (
                                    <NeuCard style={styles.addCategoryCard}>
                                        <View style={styles.addCategoryColumn}>
                                            <TextInput
                                                style={[
                                                    styles.addInputFullWidth,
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
                                                    styles.addCategoryButtonsRow
                                                }
                                            >
                                                <Pressable
                                                    onPress={() => {
                                                        setShowAddCategory(
                                                            false,
                                                        );
                                                        setNewCategoryName("");
                                                    }}
                                                    style={styles.cancelButton}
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
                                        style={styles.addCategoryButton}
                                    >
                                        <Text
                                            style={[
                                                styles.addItemButtonText,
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    errorCard: {
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    errorText: {
        fontSize: Typography.sizes.sm,
        textAlign: "center",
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
        flex: 1,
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
        padding: Spacing.md,
        fontSize: Typography.sizes.md,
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
    itemRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg,
    },
    itemName: {
        fontSize: Typography.sizes.md,
        flex: 1,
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
    footer: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing["3xl"],
    },
    addCategoryCard: {
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.md,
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
    input: {
        borderWidth: 2,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        fontSize: Typography.sizes.md,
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
