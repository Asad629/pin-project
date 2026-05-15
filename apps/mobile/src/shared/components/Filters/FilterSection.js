import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useThemeColors } from "src/hooks/useThemeColors";
import FilterPill from "./FilterPill";

const FilterSection = ({
  title,
  options,
  activeFilters,
  onFilterChange,
  style = {},
  titleIcon = null,
  titleIconColor = null,
}) => {
  const Colors = useThemeColors();

  const handlePress = (option) => {
    onFilterChange(option);
  };

  return (
    <View style={style}>
      <View style={styles.titleContainer}>
        <Text style={[styles.sectionTitle, { color: Colors.ui.textSecondary }]}>
          {title}
        </Text>
        {titleIcon && (
          <Feather
            name={titleIcon}
            size={14}
            color={titleIconColor || Colors.ui.textSecondary}
          />
        )}
      </View>
      <View style={styles.pillsContainer}>
        {options.map((option) => {
          const optionValue = option.value || option;
          const isActive = activeFilters.includes(optionValue);

          return (
            <FilterPill
              key={option.value || option.key || option}
              label={option.label || option}
              isActive={isActive}
              icon={option.icon}
              iconColor={option.iconColor}
              iconLibrary={option.iconLibrary}
              onPress={() => handlePress(optionValue)}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "400",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  pillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
});

export default FilterSection;
