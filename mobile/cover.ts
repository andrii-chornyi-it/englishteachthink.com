// Web uses the private preview asset. Native builds can override this module with cover.native.ts.
import { Platform } from "react-native";
export default {
  uri: Platform.OS === "web" ? "/cover.jpg" : "https://englishteachthink.com/london-panorama.jpg",
};
