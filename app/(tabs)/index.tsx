import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FlatButton } from "@/components/flat/flat-button";
import { FlatCard } from "@/components/flat/flat-card";
import { TripCard } from "@/components/trip-card";
import { Spacing, Typography } from "@/constants/theme";
import { useFlatColors } from "@/hooks/use-flat-styles";
import type { TripWithProgress } from "@/hooks/use-trips";
import { useTrips } from "@/hooks/use-trips";
import { useTranslation } from "@/lib/i18n/locale-context";
import { supabase } from "@/lib/supabase";

const FAB_SIZE = 56;
const FAB_OFFSET = Spacing.xl;
const SORT_ORDER_STORAGE_KEY = "@checktrip/trips_sort_order";

type SortOrder = "asc" | "desc";

export default function TripsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { trips, loading, error, refetch } = useTrips();
    const colors = useFlatColors();
    const { t } = useTranslation();
    const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

    useEffect(() => {
        AsyncStorage.getItem(SORT_ORDER_STORAGE_KEY).then((stored) => {
            if (stored === "asc" || stored === "desc") {
                setSortOrder(stored);
            }
        });
    }, []);

    const sortedTrips = useMemo(() => {
        const copy = [...trips];
        copy.sort((a, b) => {
            const da = new Date(a.created_at).getTime();
            const db = new Date(b.created_at).getTime();
            return sortOrder === "desc" ? db - da : da - db;
        });
        return copy;
    }, [trips, sortOrder]);

    const toggleSortOrder = useCallback(() => {
        setSortOrder((prev) => {
            const next = prev === "desc" ? "asc" : "desc";
            AsyncStorage.setItem(SORT_ORDER_STORAGE_KEY, next).then(
                () => {},
                () => {},
            );
            return next;
        });
    }, []);

    const handleNewTrip = () => {
        router.push("/new-trip");
    };

    const handleEditTrip = useCallback(
        (tripId: string) => {
            router.push(`/edit-trip/${tripId}`);
        },
        [router],
    );

    const handleShareTrip = useCallback(
        (tripId: string) => {
            router.push(`/share/${tripId}`);
        },
        [router],
    );

    const handleDeleteTrip = useCallback(
        (trip: TripWithProgress) => {
            Alert.alert(
                t("trips.deleteTrip"),
                t("trips.deleteTripMessage", { name: trip.name }),
                [
                    { text: t("common.cancel"), style: "cancel" },
                    {
                        text: t("common.delete"),
                        style: "destructive",
                        onPress: async () => {
                            try {
                                const { error: err } = await supabase
                                    .from("trips")
                                    .delete()
                                    .eq("id", trip.id);
                                if (err) throw err;
                                refetch();
                            } catch (err: unknown) {
                                Alert.alert(
                                    t("common.error"),
                                    err instanceof Error ? err.message : "",
                                );
                            }
                        },
                    },
                ],
            );
        },
        [refetch, t],
    );

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: colors.background,
                    paddingTop: insets.top,
                    paddingBottom: insets.bottom,
                    paddingLeft: insets.left,
                    paddingRight: insets.right,
                },
            ]}
        >
            {/* Header - title + sort button */}
            <View style={styles.header}>
                <View style={styles.headerTitleBlock}>
                    <View style={styles.titleRow}>
                        <Text
                            style={[
                                styles.title,
                                { color: colors.textSecondary },
                            ]}
                        >
                            {t("trips.myTrips")}
                        </Text>
                        <Pressable
                            onPress={toggleSortOrder}
                            style={({ pressed }) => [
                                styles.sortButton,
                                pressed && { opacity: 0.7 },
                            ]}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel={
                                sortOrder === "desc"
                                    ? t("trips.sortOrderNewestFirst")
                                    : t("trips.sortOrderOldestFirst")
                            }
                        >
                            <FontAwesome6
                                name={
                                    sortOrder === "desc"
                                        ? "arrow-down-short-wide"
                                        : "arrow-up-short-wide"
                                }
                                size={22}
                                color={colors.textSecondary}
                            />
                        </Pressable>
                    </View>
                </View>
            </View>

            {/* Error State */}
            {error && (
                <FlatCard
                    variant="outline"
                    style={[
                        styles.errorCard,
                        { backgroundColor: colors.dangerSoft },
                    ]}
                >
                    <View style={styles.errorContent}>
                        <FontAwesome6
                            name="circle-exclamation"
                            size={24}
                            color={colors.danger}
                        />
                        <Text
                            style={[styles.errorText, { color: colors.danger }]}
                        >
                            {error.message}
                        </Text>
                    </View>
                </FlatCard>
            )}

            {/* Loading State */}
            {loading && trips.length === 0 ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={sortedTrips}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TripCard
                            trip={item}
                            onEdit={handleEditTrip}
                            onDelete={handleDeleteTrip}
                            onShare={handleShareTrip}
                        />
                    )}
                    contentContainerStyle={[
                        styles.listContent,
                        {
                            paddingBottom:
                                FAB_OFFSET +
                                FAB_SIZE +
                                insets.bottom +
                                Spacing.lg,
                        },
                    ]}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={loading && trips.length > 0}
                            onRefresh={refetch}
                            tintColor={colors.primary}
                            colors={[colors.primary]}
                        />
                    }
                    ListEmptyComponent={
                        <FlatCard variant="flat" style={styles.emptyCard}>
                            <View
                                style={[
                                    styles.emptyIconContainer,
                                    { backgroundColor: colors.primarySoft },
                                ]}
                            >
                                <FontAwesome6
                                    name="plane"
                                    size={48}
                                    color={colors.primary}
                                />
                            </View>
                            <Text
                                style={[
                                    styles.emptyTitle,
                                    { color: colors.text },
                                ]}
                            >
                                {t("trips.emptyTitle")}
                            </Text>
                            <Text
                                style={[
                                    styles.emptySubtitle,
                                    { color: colors.textSecondary },
                                ]}
                            >
                                {t("trips.emptySubtitle")}
                            </Text>
                            <FlatButton
                                variant="primary"
                                onPress={handleNewTrip}
                                style={styles.emptyButton}
                                icon={
                                    <FontAwesome6
                                        name="globe"
                                        size={20}
                                        color={colors.onPrimary}
                                    />
                                }
                            >
                                {t("trips.planFirstTrip")}
                            </FlatButton>
                        </FlatCard>
                    }
                />
            )}

            {/* Floating Action Button - thumb-reachable primary action */}
            <Pressable
                onPress={handleNewTrip}
                style={[
                    styles.fab,
                    {
                        right: FAB_OFFSET + insets.right,
                        bottom: FAB_OFFSET + insets.bottom,
                        width: FAB_SIZE,
                        height: FAB_SIZE,
                        borderRadius: FAB_SIZE / 2,
                        backgroundColor: colors.primary,
                        shadowColor: colors.shadow,
                    },
                ]}
                accessibilityRole="button"
                accessibilityLabel={t("trips.newTrip")}
            >
                <FontAwesome6 name="plus" size={28} color={colors.onPrimary} />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.lg,
    },
    headerTitleBlock: {
        flex: 1,
    },
    titleRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: Spacing.sm,
    },
    sortButton: {
        padding: Spacing.xs,
    },
    greeting: {
        fontSize: Typography.sizes.sm,
        fontWeight: Typography.weights.medium,
        marginBottom: Spacing.xs,
        textTransform: "uppercase",
        letterSpacing: 1,
    },
    title: {
        fontSize: Typography.sizes["4xl"],
        fontWeight: Typography.weights.bold,
        letterSpacing: -0.5,
    },
    listContent: {
        padding: Spacing.xl,
        paddingTop: Spacing.xs,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    errorCard: {
        marginHorizontal: Spacing.xl,
        marginBottom: Spacing.md,
    },
    errorContent: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
    },
    errorText: {
        fontSize: Typography.sizes.sm,
        fontWeight: Typography.weights.medium,
    },
    emptyCard: {
        flex: 1,
        alignItems: "center",
        marginTop: Spacing.md,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: Spacing.xl,
    },
    emptyTitle: {
        fontSize: Typography.sizes["2xl"],
        fontWeight: Typography.weights.bold,
        marginBottom: Spacing.sm,
    },
    emptySubtitle: {
        fontSize: Typography.sizes.md,
        textAlign: "center",
        marginBottom: Spacing.xl,
    },
    emptyButton: {
        minWidth: 220,
    },
    fab: {
        position: "absolute",
        justifyContent: "center",
        alignItems: "center",
        elevation: 4,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
});
