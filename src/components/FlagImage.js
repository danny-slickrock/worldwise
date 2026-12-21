// A country flag with a graceful failure state.
//
// Every other remote-image surface (CountryOutline's mapsicon outline,
// CountryPhoto's Commons hero) already falls back to a themed placeholder
// instead of a permanent blank box when the CDN 404s or the device is
// offline. The flag `<Image>` — rendered identically in QuizScreen,
// LearningPathScreen, MarathonScreen, and SpeedRoundScreen — never grew that
// same fallback, so a dropped flagcdn request there just stayed a hole in
// the layout for the rest of the question. One shared component closes that
// gap everywhere a flag renders instead of patching each screen separately.
import React, { useEffect, useState } from "react";
import { View, Image, Text, StyleSheet } from "react-native";
import { flagUrl } from "../data/countries";
import { colors, themed } from "../theme";

export default function FlagImage({ code, style, resizeMode = "contain" }) {
  const uri = flagUrl(code);
  const [failed, setFailed] = useState(false);

  // A new country is a new URL worth trying, even if the last one failed.
  useEffect(() => {
    setFailed(false);
  }, [uri]);

  if (failed) {
    // Centered over whatever box the caller sized/shaped (`style` carries the
    // background, radius, and elevation) rather than a second, separately
    // toned placeholder — so the fallback sits exactly where the flag would
    // have, with no layout shift.
    return (
      <View style={[style, styles.fallback]}>
        <Text style={styles.fallbackGlyph}>⚑</Text>
      </View>
    );
  }

  return (
    <Image source={{ uri }} style={style} resizeMode={resizeMode} onError={() => setFailed(true)} />
  );
}

const styles = themed(() =>
  StyleSheet.create({
    fallback: { alignItems: "center", justifyContent: "center" },
    fallbackGlyph: { fontSize: 16, color: colors.textMuted },
  })
);
