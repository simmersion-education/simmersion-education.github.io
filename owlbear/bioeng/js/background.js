import OBR from "./vendor/obr.js";
import { headline, notificationVariant } from "./dice.js";
import { DICE_CHANNEL } from "./state.js";

if (OBR.isAvailable) {
  OBR.onReady(() => {
    OBR.broadcast.onMessage(DICE_CHANNEL, (event) => {
      const roll = event.data;
      if (!roll || typeof roll.text !== "string" || typeof roll.total !== "number") return;
      OBR.notification.show(headline(roll), notificationVariant(roll.band));
    });
  });
}
