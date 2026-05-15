import { useNavigation } from "expo-router";
import React, { useLayoutEffect } from "react";
import { HeaderLeft } from "shared/components/navigation/HeaderLeft";
import { FormData } from "src/features/project/form";

export default function EditProjectScreen() {
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderLeft close />,
    });
  }, [navigation]);

  return <FormData />;
}
