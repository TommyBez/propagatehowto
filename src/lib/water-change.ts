export const WATER_LOOK_OPTIONS = [
  { value: "clear", label: "Clear" },
  { value: "starting", label: "Starting to look cloudy" },
  { value: "cloudy", label: "Clearly cloudy" },
] as const;

export type WaterLook = (typeof WATER_LOOK_OPTIONS)[number]["value"];

export type WaterChangeKey =
  | "change_now_cloudy"
  | "change_now_days"
  | "change_now_leaves"
  | "change_now_mushy"
  | "change_today_starting_cloudy"
  | "change_today_days"
  | "on_track";

export type WaterChangeLink = {
  href: string;
  label: string;
};

export type WaterChangeResult = {
  key: WaterChangeKey;
  title: string;
  body: string;
  links: WaterChangeLink[];
  showLightAddon: boolean;
};

const JAR_CADENCE: WaterChangeLink = {
  href: "/water-propagation#jar-water-cadence-and-warning-signs",
  label: "Jar water: cadence and warning signs",
};

const WATER_PROP: WaterChangeLink = {
  href: "/water-propagation",
  label: "Water propagation",
};

const PLANT_PROP: WaterChangeLink = {
  href: "/plant-propagation",
  label: "Plant propagation",
};

export const LIGHT_ADDON = {
  body: "If cuttings still stall while the jar looks fine, check light. Iowa State: too little bright indirect light slows rooting; cuttings may rot or dry first.",
  links: [
    { href: "/tools/propagation-light-dli", label: "DLI calculator" },
    { href: "/best-grow-lights-indoor-propagation", label: "Grow lights" },
  ],
} as const;

function interpolateDays(template: string, days: number) {
  return template.replaceAll("{days}", String(days));
}

export function evaluateWaterChange(input: {
  days: number;
  look: WaterLook;
  leavesInWater: boolean;
  mushyStem: boolean;
}): WaterChangeKey {
  if (input.mushyStem) return "change_now_mushy";
  if (input.leavesInWater) return "change_now_leaves";
  if (input.look === "cloudy") return "change_now_cloudy";
  if (input.days >= 7) return "change_now_days";
  if (input.look === "starting") return "change_today_starting_cloudy";
  if (input.days >= 4) return "change_today_days";
  return "on_track";
}

export function waterChangeResult(
  key: WaterChangeKey,
  days: number,
): WaterChangeResult {
  switch (key) {
    case "change_now_cloudy":
      return {
        key,
        title: "Change now",
        body: "The water looks clearly cloudy. UMD Maryland Grows: change when water starts to look cloudy; bacterial growth can lead to rotting. Illinois Good Growing and UMN Extension (Monstera): refresh or change when cloudy. Empty the jar and refill with clean room-temperature water so the node stays wet and leaves stay dry.",
        links: [JAR_CADENCE],
        showLightAddon: false,
      };
    case "change_now_days":
      return {
        key,
        title: "Change now",
        body: interpolateDays(
          "It has been {days} days since a full change. Iowa State: change water about one to two times each week. UMD: at least twice a week unless you already changed for cloudiness. Empty and refill now, then return to that weekly rhythm.",
          days,
        ),
        links: [WATER_PROP],
        showLightAddon: false,
      };
    case "change_now_leaves":
      return {
        key,
        title: "Change now",
        body: "Leaves sitting in the water rot and foul the jar. UMD, Mobot, and Montana State: keep foliage above the waterline. Strip submerged leaves, empty the jar, and refill with clean water so only the node (and roots) stay wet.",
        links: [JAR_CADENCE],
        showLightAddon: false,
      };
    case "change_now_mushy":
      return {
        key,
        title: "Change now",
        body: "A soft, mushy, or collapsing stem is a failed cutting. Illinois Good Growing: remove cuttings that have begun to rot. UMN: a cutting with root rot may need a new cutting. Take that piece out of the jar so it does not foul the rest. Start a fresh cutting from the mother plant with a clean cut just below a node if you still want a water start. Opened sources do not print a mid-prop jar scrub or recut-the-same-stem checklist.",
        links: [WATER_PROP, PLANT_PROP],
        showLightAddon: false,
      };
    case "change_today_starting_cloudy":
      return {
        key,
        title: "Change today",
        body: "The water is starting to look cloudy. UMD: change when it starts to look cloudy. Illinois Good Growing: refresh when it starts to get cloudy. Do not wait for the next calendar change. Empty and refill today.",
        links: [JAR_CADENCE],
        showLightAddon: true,
      };
    case "change_today_days":
      return {
        key,
        title: "Change today",
        body: interpolateDays(
          "It has been {days} days since a full change. You are late in Iowa State’s about 1–2 times per week band (and UMD’s at least twice a week). Change the water today, then keep that rhythm unless cloudiness shows up sooner.",
          days,
        ),
        links: [WATER_PROP],
        showLightAddon: true,
      };
    case "on_track":
      return {
        key,
        title: "On track",
        body: interpolateDays(
          "Clear water and {days} day(s) since a full change fit Iowa State’s about 1–2 times per week band (and sit inside UMD’s at least twice a week / Montana State’s weekly notes). Keep the node underwater (Iowa State). Change sooner if the water starts to cloud (UMD, Illinois, UMN).",
          days,
        ),
        links: [WATER_PROP],
        showLightAddon: true,
      };
  }
}

export function parseWholeDays(raw: string): number | null | "invalid" {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  if (!/^\d+$/.test(trimmed)) return "invalid";
  const days = Number(trimmed);
  if (!Number.isInteger(days) || days < 0 || days > 30) return "invalid";
  return days;
}

export function isWaterLook(value: string): value is WaterLook {
  return WATER_LOOK_OPTIONS.some((option) => option.value === value);
}
