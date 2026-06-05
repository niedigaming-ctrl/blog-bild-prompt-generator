const profiles = {
  eurolotto: {
    label: "eurolottospielen.org",
    brand: "Euro-Lotto-Spiele",
    direction: "seriöse europäische Lotto-Informationsseite, vertrauenswürdig, klar, modern und redaktionell",
    palette: "tiefes Blau, Weiß und zurückhaltende Goldakzente",
    motifs: "europäische Lotterie-Atmosphäre, Lotto-Kugeln, Spielschein-Details, Zahlenraster oder sachliche Datenvisualisierung",
    avoid: "Casino-Neon, Spielautomaten, Pokerchips, Luxus-Yachten, Geldregen, jubelnde Gewinner, Gewinnversprechen, irreführende offizielle Logos, reale aktuelle Gewinnzahlen ohne ausdrückliche Vorgabe",
    checks: [
      "Seriöse Lotto-Optik statt Casino-Kitsch",
      "Keine Gewinnversprechen oder falschen aktuellen Zahlen",
      "Markenfarben Blau, Weiß und Gold"
    ]
  },
  generic: {
    label: "dein-blog.de",
    brand: "Neutraler Blog",
    direction: "hochwertiger, moderner und glaubwürdiger redaktioneller Blog",
    palette: "natürliche, ausgewogene Farben mit klaren Kontrasten",
    motifs: "ein eindeutiges Hauptmotiv passend zum Artikelthema",
    avoid: "billige Stockfoto-Optik, visuelles Chaos, Wasserzeichen, unleserlicher Text, übertriebene Werbeästhetik",
    checks: [
      "Klares redaktionelles Hauptmotiv",
      "Keine billige Stockfoto-Optik",
      "Für Blog und Social Media nutzbar"
    ]
  }
};

const imageTypes = {
  featured: {
    label: "Beitragsbild",
    purpose: "als aufmerksamkeitsstarkes Beitragsbild oberhalb eines Blogartikels",
    composition: "ein klares Hauptmotiv, starke visuelle Hierarchie, genügend ruhige Fläche für einen möglichen Titel, auch als kleines Vorschaubild gut erkennbar"
  },
  section: {
    label: "Bild im Artikel",
    purpose: "als erklärendes Bild innerhalb eines Blogartikels",
    composition: "inhaltlich präzise, ruhig und unterstützend, ohne unnötige Werbewirkung"
  },
  infographic: {
    label: "Infografik",
    purpose: "als verständliche Infografik im Blogartikel",
    composition: "saubere Informationshierarchie, wenige klar getrennte Elemente, gut lesbare Beschriftungen, viel Weißraum"
  },
  social: {
    label: "Social-Media-Bild",
    purpose: "als auffälliges Social-Media-Visual",
    composition: "sofort verständlicher Blickfang, klare Bildmitte, mobil gut lesbar"
  },
  pinterest: {
    label: "Pinterest-Pin",
    purpose: "als vertikaler Pinterest-Pin",
    composition: "vertikale Blickführung, starker oberer Einstieg, ruhiger Bereich für eine große Überschrift"
  }
};

const styles = {
  editorial: "hochwertiges, realistisches Editorial-Foto mit natürlichem Licht und glaubwürdigen Materialien",
  illustration: "moderne, klare redaktionelle Illustration mit präzisen Formen und ausgewogener Tiefe",
  infographic: "professionelle redaktionelle Infografik mit sauberer Typografie und klarer Datenhierarchie",
  premium: "hochwertiges 3D-Visual mit realistischen Oberflächen, subtiler Tiefe und kontrollierter Beleuchtung",
  minimal: "minimalistische redaktionelle Komposition mit viel ruhiger Fläche und wenigen starken Elementen"
};

const modelLabels = {
  imagegen: "ChatGPT ImageGen",
  midjourney: "Midjourney",
  flux: "Flux",
  ideogram: "Ideogram"
};

const form = document.getElementById("promptForm");
const profileSelect = document.getElementById("profile");
const siteLabel = document.getElementById("siteLabel");
const emptyState = document.getElementById("emptyState");
const resultContent = document.getElementById("resultContent");
const promptOutput = document.getElementById("promptOutput");
const promptMeta = document.getElementById("promptMeta");
const qualityList = document.getElementById("qualityList");
const toast = document.getElementById("toast");
const copyButton = document.getElementById("copyButton");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1600);
}

function value(id) {
  return document.getElementById(id).value.trim();
}

function buildPrompt(data) {
  const profile = profiles[data.profile];
  const type = imageTypes[data.imageType];
  const textInstruction = data.textOverlay
    ? `Text im Bild, exakt und fehlerfrei: "${data.textOverlay}". Der Text muss gut lesbar sein und darf nicht verändert werden.`
    : "Kein Text, keine Buchstaben, keine Zahlenfolgen als lesbares Textelement und kein Wasserzeichen im Bild.";

  const lines = [
    `Erstelle ein Bild vom Typ "${type.label}" ${type.purpose} für die Website "${profile.brand}".`,
    `Artikelthema: ${data.topic}.`,
    data.keyword ? `Hauptkeyword und inhaltlicher Kontext: ${data.keyword}.` : "",
    `Visueller Fokus: ${data.focus || profile.motifs}.`,
    `Bildstil: ${styles[data.style]}.`,
    `Markenwirkung: ${profile.direction}. Farbwelt: ${profile.palette}.`,
    `Komposition: ${type.composition}. Seitenverhältnis ${data.aspectRatio}.`,
    textInstruction,
    data.extra ? `Zusätzliche Wünsche: ${data.extra}.` : "",
    `Vermeiden: ${profile.avoid}.`,
    "Das Ergebnis soll professionell, glaubwürdig, visuell klar und direkt für einen deutschen Blog einsetzbar sein."
  ].filter(Boolean);

  if (data.model === "midjourney") {
    return `${lines.join(" ")} --ar ${data.aspectRatio.replace(":", ":")} --style raw --no watermark`;
  }

  if (data.model === "flux") {
    return `PROMPT:\n${lines.join("\n")}\n\nNEGATIVE PROMPT:\n${profile.avoid}, blurry, low quality, distorted objects, watermark`;
  }

  if (data.model === "ideogram") {
    return `${lines.join("\n")}\n\nTypography priority: ${data.textOverlay ? "high, render the exact quoted German text correctly" : "no typography needed"}.`;
  }

  return [
    `Use case: ${data.imageType === "infographic" ? "infographic-diagram" : "ads-marketing"}`,
    `Asset type: ${type.label} für einen deutschen Blog`,
    `Primary request: ${lines[0]}`,
    `Subject: ${data.topic}${data.keyword ? `, mit Fokus auf "${data.keyword}"` : ""}`,
    `Scene/backdrop: ${data.focus || profile.motifs}`,
    `Style/medium: ${styles[data.style]}`,
    `Composition/framing: ${type.composition}; Seitenverhältnis ${data.aspectRatio}`,
    `Color palette: ${profile.palette}`,
    `Text: ${data.textOverlay ? `"${data.textOverlay}" exakt und fehlerfrei` : "kein Text im Bild"}`,
    data.extra ? `Additional direction: ${data.extra}` : "",
    `Constraints: ${profile.direction}; professionell, glaubwürdig und direkt für einen deutschen Blog einsetzbar`,
    `Avoid: ${profile.avoid}, Wasserzeichen, unscharfe oder verzerrte Objekte`
  ].filter(Boolean).join("\n");
}

function renderQuality(profile, data) {
  const items = [
    ...profile.checks,
    `Passendes Format: ${imageTypes[data.imageType].label} in ${data.aspectRatio}`,
    data.textOverlay ? "Exakter Bildtext ausdrücklich festgelegt" : "Bild bewusst ohne eingebauten Text"
  ];
  qualityList.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
}

function generatePrompt(event) {
  event?.preventDefault();
  const topic = value("topic");
  if (!topic) {
    document.getElementById("topic").focus();
    return;
  }

  const data = {
    profile: profileSelect.value,
    topic,
    keyword: value("keyword"),
    imageType: value("imageType"),
    aspectRatio: value("aspectRatio"),
    focus: value("focus"),
    style: value("style"),
    model: value("model"),
    textOverlay: value("textOverlay"),
    extra: value("extra")
  };

  promptOutput.value = buildPrompt(data);
  promptMeta.textContent = `${modelLabels[data.model]} · ${imageTypes[data.imageType].label} · ${data.aspectRatio}`;
  renderQuality(profiles[data.profile], data);
  emptyState.hidden = true;
  resultContent.hidden = false;
  localStorage.setItem("blogImagePromptSettings", JSON.stringify(data));
}

function updateProfile() {
  siteLabel.textContent = profiles[profileSelect.value].label;
}

function restoreSettings() {
  const saved = localStorage.getItem("blogImagePromptSettings");
  if (!saved) return;
  try {
    const data = JSON.parse(saved);
    Object.entries(data).forEach(([key, setting]) => {
      const field = document.getElementById(key);
      if (field) field.value = setting;
    });
    updateProfile();
  } catch {
    localStorage.removeItem("blogImagePromptSettings");
  }
}

form.addEventListener("submit", generatePrompt);
profileSelect.addEventListener("change", updateProfile);

copyButton.addEventListener("click", async () => {
  try {
    if (window.navigator?.clipboard?.writeText) {
      await window.navigator.clipboard.writeText(promptOutput.value);
    } else {
      promptOutput.focus();
      promptOutput.select();
      if (!document.execCommand("copy")) {
        throw new Error("Copy command failed");
      }
      promptOutput.setSelectionRange(0, 0);
    }
    copyButton.textContent = "Prompt kopiert";
    showToast("Prompt kopiert");
  } catch {
    promptOutput.focus();
    promptOutput.select();
    copyButton.textContent = "Markiert – ⌘C drücken";
    showToast("Prompt markiert – jetzt ⌘C drücken");
  }
});

document.getElementById("resetButton").addEventListener("click", () => {
  form.reset();
  profileSelect.value = "eurolotto";
  updateProfile();
  emptyState.hidden = false;
  resultContent.hidden = true;
  promptOutput.value = "";
  localStorage.removeItem("blogImagePromptSettings");
});

restoreSettings();
