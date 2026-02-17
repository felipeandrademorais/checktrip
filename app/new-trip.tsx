import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { DateField } from "@/components/date-field";
import { NeuButton } from "@/components/ui/neu-button";
import { NeuCard } from "@/components/ui/neu-card";
import { NeuInput } from "@/components/ui/neu-input";
import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/hooks/use-auth";
import { useFlatColors } from "@/hooks/use-flat-styles";
import type { TemplateWithCategories } from "@/hooks/use-templates";
import { useTemplates } from "@/hooks/use-templates";
import { useTranslation } from "@/lib/i18n/locale-context";
import { supabase } from "@/lib/supabase";

function TemplateOption({
    template,
    selected,
    onSelect,
    colors,
    t,
}: Readonly<{
    template: TemplateWithCategories;
    selected: boolean;
    onSelect: () => void;
    colors: ReturnType<typeof import("@/hooks/use-flat-styles").useFlatColors>;
    t: (key: string) => string;
}>) {
    return (
        <Pressable
            style={[
                localStyles.templateOption,
                {
                    backgroundColor: colors.surface,
                    borderColor: selected ? colors.primary : colors.border,
                },
            ]}
            onPress={onSelect}
        >
            <Text style={[localStyles.templateName, { color: colors.text }]}>
                {template.name}
            </Text>
            <Text
                style={[
                    localStyles.templateMeta,
                    { color: colors.textSecondary },
                ]}
            >
                {template.template_categories.length} {t("newTrip.categories")}
            </Text>
        </Pressable>
    );
}

export default function NewTripScreen() {
    const router = useRouter();
    const colors = useFlatColors();
    const { t } = useTranslation();
    const { session } = useAuth();
    const {
        templates,
        loading: templatesLoading,
        refetch: refetchTemplates,
    } = useTemplates();
    const userId = session?.user?.id ?? null;

    // Refetch templates when session is available so RLS returns global + user templates
    useEffect(() => {
        if (session?.user) refetchTemplates();
    }, [session?.user?.id, refetchTemplates]);

    // Global/system templates: owner_id null or missing (always show first)
    const systemTemplates = templates.filter((tpl) => tpl.owner_id == null);
    const sharedTemplates = templates.filter(
        (tpl) => tpl.owner_id != null && tpl.owner_id !== userId,
    );
    const [step, setStep] = useState<1 | 2>(1);
    const [name, setName] = useState("");
    const [destination, setDestination] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
        null,
    );
    const [submitting, setSubmitting] = useState(false);

    const canProceed = name.trim().length > 0;

    const handleNext = useCallback(() => {
        if (!canProceed) return;
        setStep(2);
    }, [canProceed]);

    const handleCreate = useCallback(async () => {
        const trimmedName = name.trim();
        if (!trimmedName) return;

        const start = startDate.trim() || null;
        const end = endDate.trim() || null;
        if (start && end && end < start) {
            Alert.alert(
                t("newTrip.invalidDatesTitle"),
                t("newTrip.invalidDatesMessage"),
            );
            return;
        }

        setSubmitting(true);
        try {
            const { data, error } = await supabase.rpc(
                "create_trip_from_template",
                {
                    p_name: trimmedName,
                    p_destination: destination.trim() || null,
                    p_start_date: start || null,
                    p_end_date: end || null,
                    p_template_id: selectedTemplateId,
                },
            );
            if (error) throw error;
            const tripId = data as string;
            router.replace(`/trip/${tripId}`);
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : t("newTrip.createErrorMessage");
            Alert.alert(t("newTrip.createErrorTitle"), message);
        } finally {
            setSubmitting(false);
        }
    }, [name, destination, startDate, endDate, selectedTemplateId, router, t]);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={[
                localStyles.container,
                { backgroundColor: colors.background },
            ]}
        >
            <ScrollView
                contentContainerStyle={localStyles.scrollContent}
                contentInsetAdjustmentBehavior="automatic"
                keyboardShouldPersistTaps="handled"
            >
                {/* Step Indicator */}
                <View style={localStyles.stepIndicator}>
                    <View
                        style={[
                            localStyles.stepDot,
                            { backgroundColor: colors.primary },
                        ]}
                    >
                        <Text
                            style={[
                                localStyles.stepNumber,
                                { color: colors.onPrimary },
                            ]}
                        >
                            1
                        </Text>
                    </View>
                    <View
                        style={[
                            localStyles.stepLine,
                            {
                                backgroundColor:
                                    step === 2 ? colors.primary : colors.border,
                            },
                        ]}
                    />
                    <View
                        style={[
                            localStyles.stepDot,
                            {
                                backgroundColor:
                                    step === 2 ? colors.primary : colors.border,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                localStyles.stepNumber,
                                {
                                    color:
                                        step === 2
                                            ? colors.onPrimary
                                            : colors.text,
                                },
                            ]}
                        >
                            2
                        </Text>
                    </View>
                </View>
                <Text
                    style={[
                        localStyles.stepLabel,
                        { color: colors.textSecondary },
                    ]}
                >
                    {step === 1
                        ? t("newTrip.stepDetails")
                        : t("newTrip.stepTemplate")}
                </Text>

                {step === 1 ? (
                    <NeuCard style={localStyles.formCard}>
                        <NeuInput
                            label={t("newTrip.tripNameLabel")}
                            placeholder={t("newTrip.tripNamePlaceholder")}
                            value={name}
                            onChangeText={setName}
                            editable={!submitting}
                        />

                        <NeuInput
                            label={t("newTrip.destinationLabel")}
                            placeholder={t("newTrip.destinationPlaceholder")}
                            value={destination}
                            onChangeText={setDestination}
                            editable={!submitting}
                        />

                        <View style={localStyles.dateSection}>
                            <Text
                                style={[
                                    localStyles.label,
                                    { color: colors.textSecondary },
                                ]}
                            >
                                {t("newTrip.startDateLabel")}
                            </Text>
                            <DateField
                                value={startDate}
                                onChange={(d) =>
                                    setStartDate(
                                        d ? d.toISOString().slice(0, 10) : "",
                                    )
                                }
                                placeholder={t("newTrip.startDatePlaceholder")}
                                editable={!submitting}
                                maximumDate={
                                    endDate ? new Date(endDate) : undefined
                                }
                            />
                        </View>

                        <View style={localStyles.dateSection}>
                            <Text
                                style={[
                                    localStyles.label,
                                    { color: colors.textSecondary },
                                ]}
                            >
                                {t("newTrip.endDateLabel")}
                            </Text>
                            <DateField
                                value={endDate}
                                onChange={(d) =>
                                    setEndDate(
                                        d ? d.toISOString().slice(0, 10) : "",
                                    )
                                }
                                placeholder={t("newTrip.endDatePlaceholder")}
                                editable={!submitting}
                                minimumDate={
                                    startDate ? new Date(startDate) : undefined
                                }
                            />
                        </View>

                        <NeuButton
                            variant="primary"
                            onPress={handleNext}
                            disabled={!canProceed || submitting}
                            fullWidth
                            style={localStyles.nextButton}
                        >
                            {t("newTrip.nextChooseTemplate")}
                        </NeuButton>
                    </NeuCard>
                ) : (
                    <NeuCard style={localStyles.formCard}>
                        {/* No Template Option */}
                        <Pressable
                            style={[
                                localStyles.templateOption,
                                {
                                    backgroundColor: colors.surface,
                                    borderColor:
                                        selectedTemplateId === null
                                            ? colors.primary
                                            : colors.border,
                                },
                            ]}
                            onPress={() => setSelectedTemplateId(null)}
                        >
                            <Text
                                style={[
                                    localStyles.templateName,
                                    { color: colors.text },
                                ]}
                            >
                                {t("newTrip.noTemplate")}
                            </Text>
                            <Text
                                style={[
                                    localStyles.templateMeta,
                                    { color: colors.textSecondary },
                                ]}
                            >
                                {t("newTrip.noTemplateMeta")}
                            </Text>
                        </Pressable>

                        {/* Templates List - grouped */}
                        {templatesLoading ? (
                            <ActivityIndicator
                                style={localStyles.loader}
                                color={colors.primary}
                            />
                        ) : (
                            <>
                                {systemTemplates.length > 0 && (
                                    <>
                                        <Text
                                            style={[
                                                localStyles.sectionLabel,
                                                { color: colors.textSecondary },
                                            ]}
                                        >
                                            {t("newTrip.systemTemplates")}
                                        </Text>
                                        {systemTemplates.map((template) => (
                                            <TemplateOption
                                                key={template.id}
                                                template={template}
                                                selected={
                                                    selectedTemplateId ===
                                                    template.id
                                                }
                                                onSelect={() =>
                                                    setSelectedTemplateId(
                                                        template.id,
                                                    )
                                                }
                                                colors={colors}
                                                t={t}
                                            />
                                        ))}
                                    </>
                                )}
                                {sharedTemplates.length > 0 && (
                                    <>
                                        <Text
                                            style={[
                                                localStyles.sectionLabel,
                                                { color: colors.textSecondary },
                                            ]}
                                        >
                                            {t("newTrip.sharedTemplates")}
                                        </Text>
                                        {sharedTemplates.map((template) => (
                                            <TemplateOption
                                                key={template.id}
                                                template={template}
                                                selected={
                                                    selectedTemplateId ===
                                                    template.id
                                                }
                                                onSelect={() =>
                                                    setSelectedTemplateId(
                                                        template.id,
                                                    )
                                                }
                                                colors={colors}
                                                t={t}
                                            />
                                        ))}
                                    </>
                                )}
                            </>
                        )}

                        {/* Action Buttons */}
                        <View style={localStyles.buttonRow}>
                            <NeuButton
                                variant="outline"
                                onPress={() => setStep(1)}
                                disabled={submitting}
                                style={localStyles.backButton}
                            >
                                {t("newTrip.back")}
                            </NeuButton>
                            <NeuButton
                                variant="primary"
                                onPress={handleCreate}
                                loading={submitting}
                                disabled={submitting}
                                style={localStyles.createButton}
                            >
                                {t("newTrip.createTrip")}
                            </NeuButton>
                        </View>
                    </NeuCard>
                )}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const localStyles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.xl,
        paddingBottom: Spacing["3xl"],
    },
    stepIndicator: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: Spacing.sm,
    },
    stepDot: {
        width: 32,
        height: 32,
        borderRadius: BorderRadius.full,
        alignItems: "center",
        justifyContent: "center",
    },
    stepNumber: {
        fontSize: Typography.sizes.sm,
        fontWeight: Typography.weights.bold,
    },
    stepLine: {
        width: 48,
        height: 2,
        marginHorizontal: Spacing.sm,
    },
    stepLabel: {
        textAlign: "center",
        fontSize: Typography.sizes.md,
        marginBottom: Spacing.xl,
    },
    formCard: {
        gap: Spacing.lg,
    },
    label: {
        fontSize: Typography.sizes.sm,
        fontWeight: Typography.weights.medium,
        marginBottom: Spacing.xs,
    },
    dateSection: {
        gap: Spacing.xs,
    },
    nextButton: {
        marginTop: Spacing.md,
    },
    sectionLabel: {
        fontSize: Typography.sizes.sm,
        fontWeight: Typography.weights.semibold,
        marginTop: Spacing.lg,
        marginBottom: Spacing.xs,
    },
    templateOption: {
        padding: Spacing.lg,
        borderRadius: BorderRadius.md,
        borderWidth: 2,
        gap: Spacing.xs,
    },
    templateName: {
        fontSize: Typography.sizes.md,
        fontWeight: Typography.weights.semibold,
    },
    templateMeta: {
        fontSize: Typography.sizes.sm,
    },
    loader: {
        marginVertical: Spacing.xl,
    },
    buttonRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: Spacing.md,
        marginTop: Spacing.md,
    },
    backButton: {
        flex: 1,
    },
    createButton: {
        flex: 2,
    },
});
