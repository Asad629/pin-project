import { useNavigation } from "expo-router";
import { useLayoutEffect } from "react";
import { HeaderLeft } from "shared/components/navigation/HeaderLeft";
import NewSeriesForm from "src/features/series/NewSeriesForm";

export default function NewSeriesScreen() {
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HeaderLeft close />,
    });
  }, [navigation]);

  return <NewSeriesForm />;
}
