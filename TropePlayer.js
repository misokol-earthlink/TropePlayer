document.getElementById("ipadDebugBox").innerHTML +=
  "Inline body script ran<br>";
let startupModeSelected = false;
let editExistingMode = false;
let lineCount = 0;
let displayVowels = false;
let dummyvar ;
let playAllEnable = false;
let playAllResolve = null;
let audioPlaybackMode = null;
//alert("SCRIPT START");
function ipadLog(msg) {
  const box = document.getElementById("ipadDebugBox");
  if (box) {
    box.innerHTML += String(msg) + "<br>";
  }
  console.log(msg);
}
console.log("TropePlayer JS version: EDIT-BUTTON-TEST-1");
window.onerror = function(message, source, lineno, colno, error) {
  ipadLog("ERROR: " + message + " at line " + lineno + ":" + colno);
};

window.addEventListener("unhandledrejection", function(event) {
  ipadLog("PROMISE ERROR: " + event.reason);
});

ipadLog("Script started");
let buildTableOpen = false;
let activeBuildLineIndex = 0;
const comboTropeNames = [
  "SofAliyah",
  "SofAliyah2",
  "SofAliyah3",
  "Munach-Katon",
  "Kadma-V'azlah",
  "Munach-Rvi'i"
];

/* =========================================================
   DEVICE / MODE SELECTION
   ========================================================= */

/*
  PC testing flags:
    - Use these only when the filename does NOT contain IPAD.
    - If filename contains IPAD, these flags are ignored.
*/
const forceTouchDevice = true;    // PC debug: true = simulate iPad/touch
const forceDesktopMode = false;   // PC debug: true = force desktop mode

const currentFileName =
  window.location.pathname
    .split("/")
    .pop()
    .toUpperCase();

const fileNameIsIPad =
  currentFileName.includes("IPAD");

const actualTouchDevice =
  ("ontouchstart" in window) ||
  (navigator.maxTouchPoints > 0);

let isTouchDevice = false;
let touchModeActive = false;
if (fileNameIsIPad) {

  // Real iPad/IPAD-named version always wins.
  // Force flags are irrelevant here.
  isTouchDevice = true;

} else if (forceDesktopMode) {

  // PC override: force desktop behavior.
  isTouchDevice = false;

} else if (forceTouchDevice) {

  // PC override: simulate iPad/touch behavior.
  isTouchDevice = true;

} else {

  // Normal automatic detection.
  isTouchDevice = actualTouchDevice;

}


console.log("currentFileName =", currentFileName);
console.log("fileNameIsIPad =", fileNameIsIPad);
console.log("actualTouchDevice =", actualTouchDevice);
console.log("forceTouchDevice =", forceTouchDevice);
console.log("forceDesktopMode =", forceDesktopMode);
console.log("touchModeActive =", touchModeActive);
let viewLyricsMode = false;
let activeLyricsLines = [];
let smoothAudioContext = null;
let smoothSourceNode = null;
let activeFileLines = [];
let activeFiles = [];

/* Parsha repository source state.
   GitHub remains the default. Local mode affects only ParshaRepository files;
   ./Trope/ and Pocket Torah source/fallback handling remain unchanged. */
let parshaRepositorySource = "github";
let localParshaFiles = new Map();
let localAudioDirectoryHandle = null;
let localLineAudioFiles = new Map();
let localAudioObjectUrl = null;
let localSourceCatalog = null;
let onlineHHSource = null;
let onlineHHDisplayName = null;
let onlineHHCatalog = null;
let onlineHHReading = null;
let onlinePlaybackGeneration = 0;
let onlineMp3Cancel = null;
let localPortionHandles = new Map();
let localSelectedPortion = null;
let localMp3StopTimer = null;
let ptEnabled = false;
let usePocketTorah = false;
let ptParshaName = "";
let ptLineData = [];
let ptPlaybackSegments = [];

let resolveMunachChoice = null;
const dirtyColor = "maroon";
const cleanColor = "darkgreen";
const comboColor = "blue";
var buildMode = false;
let currentModalTropeWave = "";
let currentMunachFollowingTrope = "";
/* Folder containing WAV files */
//const audioPath =    "file:///C:/Users/misok/OneDrive/Documents/MuseScore3/Scores/Trope/";
const audioPath = "./Trope/";
const imagePath = "./Images/";
/* File names without extension */
const tropeNames = [
  "Darga",
  "EtNachTah",
  "Geresh",
  "Gershayim",
  "Kadma",
  "Kadma-V'azlah",
  "Karne-farah",
  "Katon",
  "Mapach",
  "Merchah",
  "MerchahK'fulah",
  "Munach",
  "Munach-Katon",
  "Munach-l'garmeih",
  "Munach-Rvi'i",
  "PashTa",
  "Pazer",
  "Rvi'i",
  "Segol",
  "Shalshelet",
  "SofAliyah",
  "SofAliyah2",
  "SofAliyah3",
  "SofPaSuk",
  "Tipchah",
  "T'LishaGadola",
  "T'LishaK'tanah",
  "Tvir",
  "V'azlah",
  "YareachBenYomo",
  "Y'tiv",
  "ZakefGadol",
  "Zarka"
];

const hebrewTropeNames = {
  Darga:             "דַּרְגָּ֧א",
  EtNachTah:         "אֶתְנַחְתָּ֑א",
  Geresh:            "גֵּרֵ֜שׁ",
  Gershayim:         "גֵּרְשַׁ֞יִם",
  Kadma:             "קַדְמָ֨א",
 "Kadma-V'azlah": "קַדְמָ֨א אַזְלָ֜א",
  "Karne-farah":     "קַרְנֵי פָרָ֟ה",
  Katon:             "קָטֹ֔ן",
  Mapach:            "מַהְפַּ֤ךְ",
  Merchah:           "מֵרְכָ֥א",
  "MerchahK'fulah":  "מֵרְכָ֦א כְּפוּלָה",
  Munach:            "מֻנַּ֣ח",
  "Munach-Katon":    "מֻנַּ֣ח קָטֹ֔ן",
  "Munach-l'garmeih": "מֻנַּ֣ח ׀ (לְגַרְמֵיהּ)",
  "Munach-Rvi'i":    "מֻנַּ֣ח רְבִיעִ֗י",
  PashTa:            "פַּשְׁטָ֙א",
  Pazer:             "פָּזֵ֡ר",
  "Rvi'i":           "רְבִיעִ֗י",
  Segol:             "סֶגּ֒וֹל",
  Shalshelet:        "שַׁלְשֶׁ֓לֶת",
  SofAliyah:          "מֵרְכָ֥א טִפְּחָ֖א מֵרְכָ֥א סוֹף פָּסֽוּק׃",
  SofAliyah2:        "מֵרְכָ֥א טִפְּחָ֖א סוֹף פָּסֽוּק׃",
 SofAliyah3:        "טִפְּחָ֖א סוֹף פָּסֽוּק׃",
  SofPaSuk:          "סוֹף פָּסֽוּק׃",
  Tipchah:           "טִפְּחָ֖א",
  "T'LishaGadola":   "תְּלִישָׁא גְּדוֹלָ֠ה",
  "T'LishaK'tanah":  "תְּלִישָׁא קְטַנָּ֩ה",
  Tvir:              "תְּבִירָ֛א",
 "V'azlah":         "אַזְלָ֜א",
  YareachBenYomo:    "יָרֵחַ בֶּן יוֹמ֪וֹ",
  "Y'tiv":           "יְתִ֚יב",
  ZakefGadol:        "גָּד֕וֹל",
  Zarka:             "זַרְקָ֮א"
};

/* clean / dirty playback collections */
const cleanNames = [
  {hover: "Etnachtah Family", name: "EtNachTah", unicode: "0591", wav: "EtNachTah.wav", image: "" },
  {hover: "Very rare trope found once in Torah (Numbers 35:5).", name: "Karne-farah", unicode: "059F", wav: "Karne-farah.wav", image: "" },
  {hover: "May be in combo tropes such as Munach-Katon and often called Zakef Katon.  Since Portnoy et.al. use Katon for this trop name this is how it appears in the trope names. Zakef does not appear in trope name transliterations or in the image of the music scale and associated lyrics in the trope detail display popup window.", name: "Katon", unicode: "0594", wav: "Katon.wav", image: "" },
  {hover: "Rare trope found in Torah 5 times.  Repeated note then finishing on higher pitch trill on closing melisma.", name: "MerchahK'fulah", unicode: "05A6", wav: "MerchahK'fulah.wav", image: "" },
  {hover: "Text", name: "Pazer", unicode: "05A1", wav: "Pazer.wav", image: "" },
  {hover: "Text", name: "Rvi'i", unicode: "0597", wav: "Rvi'i.wav", image: "" },
  {hover: "Always on the last letter of the word.  If the accented syllable is elsewhere, the same mark is used again.  Howver this is a single applction of the trope.", name: "Segol", unicode: "0592", wav: "Segol.wav", image: "" },
  {hover: "Text", name: "Shalshelet", unicode: "0593", wav: "Shalshelet.wav", image: "" },
  {hover: "Text", name: "SofPaSuk", unicode: "05C3", wav: "SofPaSuk.wav", image: "" },
  {hover: "Text", name: "Tipchah", unicode: "0596", wav: "Tipchah.wav", image: "" },
  {hover: "Text", name: "Tvir", unicode: "059B", wav: "Tvir.wav", image: "" },
  {hover: "Trope name is Azlah and must follow Kadma.  See Kadma-V'azlah. Use v' with the name to emphasize this relationshp.  Without Kadma, see Geresh.", name: "V'azlah", unicode: "059C", wav: "V'azlah.wav", image: "" },
  {hover: "Very rare trope found once in Torah (Numbers 35:5).", name: "YareachBenYomo", unicode: "05AA", wav: "YareachBenYomo.wav", image: "" },
  {hover: "Text", name: "Y'tiv", unicode: "059A", wav: "Y'tiv.wav", image: "" },
  {hover: "Text", name: "ZakefGadol", unicode: "0595", wav: "ZakefGadol.wav", image: "" },
  {hover: "Always on the last letter of the word.  If the accented syllable is elsewhere, the same mark is used again.  Howver this is a single applction of the trope.", name: "Zarka", unicode: "05AE", wav: "Zarka.wav", image: "" },
  {hover: "Text", name: "Geresh", unicode: "059C", wav: "Geresh.wav", image: "" },
  {hover: "Text", name: "Mapach", unicode: "05A4", wav: "Mapach.wav", image: "" },
  {hover: "Treated as a single trope name but in reality it is an instance of Munach appearing before a Munach Rvi'i sequence. Also the two words marked with Munach trope are separated with a vertical line called a pasik. In this unique situtation, the trope is named Muncah L'garmeih and the melody of the munach is more complex than other melodies for the trope. In the cantillation symbol on the display page tropemark is just a munach but the pasik in the following text character postion is shown for emphasis.", name: "Munach-l'garmeih", unicode: "05A3", wav: "Munach-l'garmeih.wav", image: "" },
  {hover: "Always on the last letter of the word.  If the accented syllable is elsewhere, the same mark is used again.  Howver this is a single applction of the trope.", name: "PashTa", unicode: "0599", wav: "PashTa.wav", image: "" },
  {hover: "Always on the first letter of the word.  If the accented syllable is elsewhere, the same mark is used again.  Howver this is a single applction of the trope.", name: "T'LishaGadola", unicode: "05A0", wav: "T'LishaGadola.wav",    image: "" },
  {hover: "Always on the last letter of the word.  If the accented syllable is elsewhere, the same mark is used again.  Howver this is a single applction of the trope.", name: "T'LishaK'tanah", unicode: "05A9", wav: "T'LishaK'tanah.wav",  image: "" }
];
const comboHoverText = {
  "SofAliyah": "Combined aliyah-ending playback for the sequence Merchah, Tipchah, Merchah, Sof Pasuk.",
  "SofAliyah2": "Combined aliyah-ending playback for the sequence Merchah, Tipchah, Sof Pasuk.",
  "SofAliyah3": "Combined aliyah-ending playback for the sequence Tipchah,  Sof Pasuk.",
  "Munach-Katon": "Combo entry for  Munach, Katon.",
  "Munach-Rvi'i": "Combo entry for  Munach, Rvi'i.",
  "Kadma-V'azlah": "Combo entry for Kadma, Azlah and label as a special trope sequence in Rvi'i family. Without the Kadma,  the folowing trope would be Geresh with same marking."
};
const dirtyNames = [
  {
    hover: "Text",
    name: "Darga",
    unicode: "05A7",
    wav: "Darga.wav",
    image: "",
    families: ["Default", "Tvir", "Rvi'i"]
  },
  {
    hover: "Text",
    name: "Gershayim",
    unicode: "059E",
    wav: "Gershayim.wav",
    image: "",
    families: ["Default", "Tvir", "Rvi'i"]
  },
  {
    hover: "See comment for Kadma V'azlah.  Otherwise Kadma is played with a common melody regardless of the following trope, but in actual Cantillation there could be more variation than provided for  in this applicaiton.",
    name: "Kadma",
    unicode: "05A8",
    wav: "Kadma.wav",
    image: "",
    families: ["Default", "Katon", "Tvir", "Segol", "Rvi'i"]
  },
  {
    hover: "Text",
    name: "Merchah",
    unicode: "05A5",
    wav: "Merchah.wav",
    image: "",
    families: ["Default", "EtNachTah", "SofPaSuk", "Katon", "Tvir", "Segol"]
  },
/*
 {
    hover: "Text",
    name: "T'LishaGadola",
    unicode: "05A0",
    wav: "T'LishaGadola.wav",
    image: "",
    families: ["Default", "Katon", "Segol", "Rvi'i"]
  },
  {
    hover: "Text",
    name: "T'LishaK'tanah",
    unicode: "05A9",
    wav: "T'LishaK'tanah.wav",
    image: "",
    families: ["Default", "Tvir", "Rvi'i"]
  },
*/
  {
    hover: "Appears in several families.  Melody chanes with the trope following.  Sound played is based on this distinction.  Munach L'garmeih is separtely identified for correct playback.",
    name: "Munach",
    unicode: "05A3",
    wav: "Munach.wav",
    image: "",
    families: ["Default", "EtNachTah", "Katon", "Tvir", "Segol", "Rvi'i"]
  }
 
];
const tropeFamilyMap = {
  "Darga": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": true,
    "Rvi'i": true,
    "Segol": false
  },
  "EtNachTah": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Geresh": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Gershayim": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": true,
    "Rvi'i": true,
    "Segol": false
  },
  "Kadma": {
    "EtNachTah": false,
    "Katon": true,
    "SofPasuk": false,
    "Tvir": true,
    "Rvi'i": true,
    "Segol": true
  },
"Kadma-V'azlah": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": true,
    "Segol": false
  },

  "Karne-farah": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Katon": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Mapach": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Merchah": {
    "EtNachTah": true,
    "Katon": true,
    "SofPasuk": true,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": true
  },
  "MerchahK'fulah": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Munach": {
    "EtNachTah": true,
    "Katon": true,
    "SofPasuk": false,
    "Tvir": true,
    "Rvi'i": true,
    "Segol": true
  },
  "Munach-Katon": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Munach-l'garmeih": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Munach-Rvi'i": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "PashTa": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Pazer": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Rvi'i": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Segol": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Shalshelet": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "SofAliyah": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "SofAliyah2": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
 "SofAliyah3": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "SofPaSuk": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Tipchah": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "T'LishaGadola": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "T'LishaK'tanah": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Tvir": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "V'azlah": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "YareachBenYomo": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Y'tiv": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "ZakefGadol": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  },
  "Zarka": {
    "EtNachTah": false,
    "Katon": false,
    "SofPasuk": false,
    "Tvir": false,
    "Rvi'i": false,
    "Segol": false
  }
};

const FAMILY_GLYPHS = {
  EtNachTah:
    `<span class="familyGlyph" style="background:darkblue;">ET</span>`,

  SofPasuk:
    `<span class="familyGlyph" style="background:maroon;">SP</span>`,

  Katon:
    `<span class="familyGlyph" style="background:darkgreen;">K</span>`,

  Segol:
    `<span class="familyGlyph" style="background:purple;">S</span>`,

  Tvir:
    `<span class="familyGlyph" style="background:brown;">T</span>`,

  "Rvi'i":
    `<span class="familyGlyph" style="background:darkorange;">R</span>`
};

const table = document.getElementById("tropeTable");
const player = document.getElementById("player");

function buildTropeUnicodeDisplay(tropeName) {
  if (comboTropeNames.includes(tropeName)) {
    return "";
  }
  const tropeInfo = findTropeInfo(tropeName);
  if (!tropeInfo || !tropeInfo.unicode) {
    return "";
  }
  if (tropeInfo.name === "SofPaSuk") {
    return "\u00A0" + "\u05BD" + "\u05C3";
  }
  if (tropeInfo.name === "Munach-l'garmeih") {
    return "\u00A0" +
      String.fromCharCode(parseInt(tropeInfo.unicode, 16)) +
      "\u00A0" +
      "\u05C0";
  }

  return "\u00A0" +
    String.fromCharCode(parseInt(tropeInfo.unicode, 16));
}

function buildTropeTable() {tropeNames.forEach((name, index) => {
  const row = document.createElement("tr");

  /* Index column */
  const indexCell = document.createElement("td");
  indexCell.textContent = index + 1;

indexCell.onclick = function(event) {
  event.stopPropagation();
  if (!buildTableOpen) {
    return;
  }

  addTropeToCurrentBuildLine(name);
};
  /* Trope column */
  const tropeCell = document.createElement("td");
//  tropeCell.textContent = name;
tropeCell.innerHTML = formatTropeNameForDisplay(name);

tropeCell.dataset.hoverText = getHoverText(name);

if (touchModeActive) {
  const infoGlyph = document.createElement("span");

  infoGlyph.textContent = "❓";
  infoGlyph.className = "touch-info-glyph";
  infoGlyph.title = "Show trope information";

infoGlyph.onclick = function(event) {
  event.stopPropagation();

  const hoverBox = document.getElementById("tropeHoverBox");
  const hoverText = getHoverText(name);

  if (!hoverText) {
    return;
  }

 if (
  hoverBox.style.display === "block" &&
  hoverBox.textContent === hoverText
) {
  hoverBox.style.display = "none";
  return;
}

hoverBox.style.display = "block";
hoverBox.style.position = "fixed";
hoverBox.style.left =   (touch.clientX - 80) + "px";
hoverBox.style.top =   (touch.clientY - 60) + "px";
hoverBox.style.transform = "";
hoverBox.style.zIndex = "300000";
hoverBox.style.pointerEvents = "auto";

};  tropeCell.appendChild(infoGlyph);
}

  tropeCell.style.cursor = "pointer";
tropeCell.style.fontWeight = "bold";

tropeCell.onclick = function () {
  if (buildMode === false) {
    openTropeModal(name);
  } else {
    addTropeToActiveLine(name);
  }
};

/* hover actions */

if (!touchModeActive) {

 tropeCell.onmouseenter = function(event) {

  const hoverBox =
    document.getElementById("tropeHoverBox");

  if (!this.dataset.hoverText) {
    return;
  }

  const rect =
    this.getBoundingClientRect();

  hoverBox.textContent =
    this.dataset.hoverText;

  hoverBox.style.left =
    (rect.right + 12) + "px";

  hoverBox.style.top =
    rect.top + "px";

  hoverBox.style.display = "block";
};

tropeCell.onmousemove = function(event) {
  // fixed position
};

tropeCell.onmouseleave = function() {
  document.getElementById("tropeHoverBox").style.display = "none";
};

}


  /* Symbol column */
const symbolCell = document.createElement("td");
symbolCell.textContent = buildTropeUnicodeDisplay(name);
symbolCell.style.fontFamily = "'Times New Roman', serif";
symbolCell.style.fontSize = "28px";
symbolCell.style.fontWeight = "bold";
symbolCell.style.direction = "rtl";
symbolCell.style.unicodeBidi = "isolate";
symbolCell.style.textAlign = "center";
symbolCell.style.color = "maroon";

  /* Family column */
  const familyCell = document.createElement("td");
  familyCell.innerHTML = buildFamilyGlyphString(name);

  /* Empty columns */
  const hebrewCell = document.createElement("td");
  const notesCell = document.createElement("td");

  row.appendChild(indexCell);
  row.appendChild(tropeCell);
row.appendChild(symbolCell);
  row.appendChild(familyCell);


  table.appendChild(row);
});

}

function buildFamilyGlyphString(tropeName) {
  const familyMap = tropeFamilyMap[tropeName];

  if (!familyMap) return "";

  let html = "";

  if (familyMap.EtNachTah === true) html += FAMILY_GLYPHS.EtNachTah + "&nbsp;";
  if (familyMap.SofPasuk === true)  html += FAMILY_GLYPHS.SofPasuk  + "&nbsp;";
  if (familyMap.Katon === true)     html += FAMILY_GLYPHS.Katon     + "&nbsp;";
  if (familyMap.Segol === true)     html += FAMILY_GLYPHS.Segol     + "&nbsp;";
  if (familyMap.Tvir === true)      html += FAMILY_GLYPHS.Tvir      + "&nbsp;";
  if (familyMap["Rvi'i"] === true)  html += FAMILY_GLYPHS["Rvi'i"]  + "&nbsp;";

  return html.trim();
}

let currentModalTrope = "";

async function openTropeModal(tropeName) {

  const tropeInfo = findTropeInfo(tropeName);

  let tropeWave = tropeName + ".wav";
let noteImageName = tropeName + ".jpg";

 if (tropeName === "Munach") {
  tropeWave = await openMunachChoiceModal();

  if (!tropeWave) {
    return;
  }

  noteImageName = tropeWave.replace(".wav", ".jpg");

  if (currentMunachFollowingTrope === "Segol") {
    noteImageName = "Munach4S.jpg";
  }
}

 currentModalTrope = tropeName;
currentModalTropeWave = tropeWave;

document.getElementById("modalTropeName").textContent = tropeName;

  document.getElementById("modalTropeName").textContent = tropeName;
 const symbolBox =
  document.getElementById("modalSymbolBox");

const imageBox =
  document.getElementById("modalTropeImageBox");
const noteBox =
  document.getElementById("modalNoteBox");

if (tropeInfo && tropeInfo.unicode) {

  if (tropeInfo.name === "SofPaSuk") {

   symbolBox.textContent =
    "\u05C3" +
    "\u00A0" +
    "\u05BD";
  } else if (tropeInfo.name === "Munach-l'garmeih") {

    symbolBox.textContent =
      String.fromCharCode(parseInt("05C0", 16)) +
      "\u00A0" +
      "\u00A0" +
      String.fromCharCode(parseInt(tropeInfo.unicode, 16));

  } else {

    symbolBox.textContent =
      "\u00A0" +
      String.fromCharCode(parseInt(tropeInfo.unicode, 16));

  }

} else {

  symbolBox.textContent = "";

}
/* Large trope image */

const hebrewName =
  hebrewTropeNames[tropeName] || tropeName;

imageBox.innerHTML =
  `<div
      style="
        width:100%;
        height:100%;

        display:flex;
        justify-content:center;
        align-items:center;

        direction:rtl;
        unicode-bidi:isolate;

        font-family:'Times New Roman', serif;
        font-size:28px;
        font-weight:bold;
        color:maroon;

        white-space:nowrap;

        box-sizing:border-box;
        padding:0 12px;

        text-align:center;
      "
    >
      ${hebrewName}
    </div>`;

const comboMessage =
  document.getElementById("comboNoteMessage");

if (comboTropeNames.includes(tropeName)) {

  comboMessage.textContent =
    tropeName +
    " is not an actual trope name but has been used to group several actual trope names, as indicated by the lyrics in the music score above, for enhanced audio playback. The actual text portion would be marked with these distinct trope symbols.";

  comboMessage.style.display = "inline-block";

} else {

  comboMessage.textContent = "";
  comboMessage.style.display = "none";

}


document.querySelector(".tropeModalBox")
  .classList.remove("modalExpanded");

document.getElementById("modalSizeButton")
  .textContent = "⊕";

document.getElementById("tropeModal").style.display = "block";

const noteImageFile =
  imagePath +
  encodeURIComponent(noteImageName) +
  "?v=" +
  Date.now();

noteBox.innerHTML =
  `<div
      style="
        width:100%;
        height:100%;
        display:flex;
        justify-content:center;
        align-items:center;
      "
    >
      <img
        src="${noteImageFile}"
        style="
          max-width:90%;
          max-height:67%;
          object-fit:contain;
        "
      >
    </div>`;



}

function closeTropeModal() {
  document.getElementById("tropeModal").style.display = "none";
}

function findTropeInfo(tropeName) {
  return cleanNames.find(t => t.name === tropeName) ||
         dirtyNames.find(t => t.name === tropeName) ||
         null;
}

document.getElementById("modalCloseButton").onclick = closeTropeModal;

document.getElementById("modalPlayButton").onclick = function () {
  const wavFile =
    audioPath +
    encodeURIComponent(currentModalTropeWave) +
    "?v=" +
    Date.now();

  player.src = wavFile;

  player.play();
};
/* ==========================================================================
     3. THE JAVASCRIPT LOGIC ENGINE
     Add this directly into your global script file or within open <script> tags.
     ========================================================================== */
/* Blue panel global state */
 buildMode = false;
 lineItems = [];
let lineCounter = 0;

/* Blue panel DOM references */

let bluePanel = null;
let dynamicContainer = null;
let minimizeBtn = null;
let resetBtn = null;
let saveBtn = null;

/* Initialize after page elements exist */

function initializeBluePanel() {
  bluePanel = document.getElementById("blueFormPanel");
  dynamicContainer = document.getElementById("dynamicLinesContainer");
  minimizeBtn = document.getElementById("minimizePanelBtn");
  resetBtn = document.getElementById("resetPanelBtn");
  saveBtn = document.getElementById("savePanelBtn");
  addLineBtn = document.getElementById("addLineBtn");
  minimizeBtn.onclick = minimizeBluePanel;
  resetBtn.onclick = resetBluePanel;
  saveBtn.onclick = saveBluePanelData;
  addLineBtn.onclick = addNewBluePanelLine;
 if (lineItems.length === 0) {
  addNewBluePanelLine();
} else {
  renderBluePanel();
}
}

/* Render panel contents */

function renderBluePanel() {
 if (!dynamicContainer) {
    console.error("dynamicContainer is not defined or #dynamicLinesContainer was not found.");
    return;
  }

  dynamicContainer.innerHTML = "";

 
  lineItems.forEach(renderLineItemRow);
}


function renderLineItemRow(item, index) {
  const lineDiv = document.createElement("div");
  lineDiv.className = "data-line-row";

  if (index === activeLineIndex) {
    lineDiv.classList.add("active-line-row");
  }

  lineDiv.dataset.id = item.id;

  const lineNumber = document.createElement("span");
  lineNumber.className = "line-number";
  lineNumber.textContent = "Line " + (index + 1) + ":";

  const valueInput = document.createElement("div");
  valueInput.className = "line-value-input";
  valueInput.contentEditable = "true";
  valueInput.spellcheck = false;

valueInput.onclick = function(event) {
  event.stopPropagation();

  activeLineIndex = index;

  document
    .querySelectorAll(".data-line-row")
    .forEach(function(row) {
      row.classList.remove("active-line-row");
    });

  lineDiv.classList.add("active-line-row");
};

valueInput.onfocus = function() {
  activeLineIndex = index;

  document
    .querySelectorAll(".data-line-row")
    .forEach(function(row) {
      row.classList.remove("active-line-row");
    });

  lineDiv.classList.add("active-line-row");
};

  valueInput.innerHTML = item.tropes
    .map(function (tropeName) {
      return formatTropeNameForDisplay(tropeName);
    })
    .join('<span class="trope-delimiter">+</span>');

  valueInput.onblur = function () {
    const editedText =
      valueInput.innerText.trim();

    item.tropes =
      editedText
        .split("+")
        .map(function(name) {
          return name.trim();
        })
        .filter(function(name) {
          return name.length > 0;
        });

    renderBluePanel();
  };

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-line-btn";
  deleteButton.textContent = "✕";

  deleteButton.onclick = function () {
    removeLineItem(item.id);
  };

  lineDiv.appendChild(lineNumber);
  lineDiv.appendChild(valueInput);
  lineDiv.appendChild(deleteButton);

  dynamicContainer.appendChild(lineDiv);
}

/* Data updates */

function addLineItem(cellText) {
  lineCounter++;

  lineItems.push({
    id: lineCounter,
    value: cellText,
    note: ""
  });

  renderBluePanel();
}

function removeLineItem(id) {

  lineItems = lineItems.filter(function (item) {
    return item.id !== id;
  });

  if (lineItems.length === 0) {
    addNewBluePanelLine();
    return;
  }

  if (activeLineIndex >= lineItems.length) {
    activeLineIndex = lineItems.length - 1;
  }

  renderBluePanel();
}

function resetBluePanel() {
  if (confirm("Are you sure you want to completely discard current modifications?")) {
    lineItems = [];
   activeLineIndex = 0;
   addNewBluePanelLine();
    lineCounter = 0;
    renderBluePanel();
  }
}

function saveBluePanelData() {
  if (lineItems.length === 0) {
    alert("Save operation canceled: The workspace is completely blank.");
    return;
  }

downloadBluePanelData();
  console.log(
    "Transmitting dataset to structural repository database:",
    JSON.stringify(lineItems)
  );

  alert("Dataset safely committed to data repository.");

 lineItems = [];
activeLineIndex = 0;
addNewBluePanelLine();
}

/* Mode and panel visibility */

function togglePanelMode() {
if (!startupModeSelected) {
return;
}
  buildMode = !buildMode;

  if (buildMode) {
    showBluePanel();
buildTableOpen = true;
  } else {
    hideBluePanel();
buildTableOpen = false;
  }

  return buildMode;
}
function downloadBluePanelData() {

  const fileBaseName = prompt(
    "Enter repository name for this trope file:",
    "NewTropeFile"
  );

  if (!fileBaseName) {
    alert("Save canceled: no file name entered.");
    return;
  }

  const repositoryData = {
    name: fileBaseName,
    description: "Description",
    lines: lineItems.map(function(item, index) {
      return {
        lineName: "Line-" + (index + 1),
        tropes: item.tropes
      };
    })
  };

  const jsonText =
    JSON.stringify(repositoryData, null, 2);

  const blob = new Blob(
    [jsonText],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileBaseName + ".json";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
function setBuildMode(newMode) {
  buildMode = newMode === true;

  if (buildMode) {
    showBluePanel();
    buildTableOpen = true;
  } else {
    hideBluePanel();
    buildTableOpen = false;
  }

  return buildMode;
}
function showBluePanel() {
  renderBluePanel();
  bluePanel.classList.remove("hidden");
}

function hideBluePanel() {
  bluePanel.classList.add("hidden");
}

function minimizeBluePanel() {
  setBuildMode(false);
}

/* Table click helper */

function handleTropeCellClick(tropeName) {
  if (isBuildModeActive()) {
    addLineItem(tropeName);
  } else {
    openTropeModal(tropeName);
  }
}

/* =========================================================
   BLUE PANEL LINE MANAGEMENT
   ========================================================= */

lineItems = [];
let activeLineIndex = 0;

/* Add a brand new empty line and make it active */

function addNewBluePanelLine() {

  lineItems.push({
   id: Date.now() + Math.random(),
  tropes: [],
  });

  activeLineIndex = lineItems.length - 1;

  renderBluePanel();
}

/* Add a trope/name to the currently active line */

function addTropeToActiveLine(name) {

  /* Safety check in case no line exists yet */

  if (lineItems.length === 0) {
    addNewBluePanelLine();
  }

  const activeLine = lineItems[activeLineIndex];

activeLine.tropes.push(name);

  renderBluePanel();
}

/* Optional helper to clear all lines */

function resetBluePanelLines() {

  lineItems = [];
  activeLineIndex = 0;

  renderBluePanel();
}
const munachChoices = [
  "Mapach",
  "Darga",
  "EtNachTah",
  "PashTa",
  "Segol",
  "T'LishaGadola",
  "T'LishaK'tanah",
  "Katon",
  "Zarka"
];

const munachFollowingTropeMap = {
  Mapach: "Munach4.wav",
  Darga: "Munach4.wav",

  EtNachTah: "Munach3.wav",
  PashTa: "Munach3.wav",
  Segol: "Munach3.wav",
  "T'LishaGadola": "Munach3.wav",
  "T'LishaK'tanah": "Munach3.wav",
  Katon: "Munach3.wav",
  Zarka: "Munach3.wav"
};

let pendingMunachTropeInfo = null;

function buildMunachChoiceButtons() {
  const buttonContainer = document.getElementById("munachChoiceButtons");

  if (!buttonContainer) {
    alert("munachChoiceButtons container not found.");
    return;
  }

  buttonContainer.innerHTML = "";

  munachChoices.forEach(function(tropeName) {
    const btn = document.createElement("button");

    btn.type = "button";
    btn.textContent = tropeName;

    btn.onclick = function() {
      selectMunachFollowingTrope(tropeName);
    };

    buttonContainer.appendChild(btn);
  });
}

function openMunachChoiceModal() {
  buildMunachChoiceButtons();

  document.getElementById("munachChoiceOverlay").style.display = "flex";

  return new Promise(function(resolve) {
    resolveMunachChoice = resolve;
  });
}

function closeMunachChoiceModal() {
  document.getElementById("munachChoiceOverlay").style.display = "none";
  pendingMunachTropeInfo = null;
}

function selectMunachFollowingTrope(followingTropeName) {
  currentMunachFollowingTrope = followingTropeName;
  let selectedWav;
  if (followingTropeName === "Darga" || followingTropeName === "Mapach") {
    selectedWav = "Munach4.wav";
  } else {
    selectedWav = "Munach3.wav";
  }

  document.getElementById("munachChoiceOverlay").style.display = "none";

  if (resolveMunachChoice) {
    resolveMunachChoice(selectedWav);
    resolveMunachChoice = null;
  }
}

document.addEventListener("DOMContentLoaded", function() {

console.log("DOMContentLoaded reached for edit button test");
const editExistingBtn =    document.getElementById("editExistingBtn");

if (editExistingBtn) {
  editExistingBtn.onclick = function() {
    //alert("Edit Existing clicked");
    openActiveFilesSelector(true);
  };
}
  const cancelButton = document.getElementById("munachChoiceCancel");

  if (cancelButton) {
    cancelButton.onclick = function() {
      document.getElementById("munachChoiceOverlay").style.display = "none";

      if (resolveMunachChoice) {
        resolveMunachChoice(null);
        resolveMunachChoice = null;
      }
    };
  }
  buildMunachChoiceButtons();
  initializeBluePanel();
  initializeTropeHoverBoxClickClose();
const modalSizeButton =
  document.getElementById("modalSizeButton");

if (modalSizeButton) {

  modalSizeButton.onclick = function() {

    const modalBox =
      document.querySelector(".tropeModalBox");

    modalBox.classList.toggle("modalExpanded");

    this.textContent =
      modalBox.classList.contains("modalExpanded")
        ? "⊖"
        : "⊕";
  };

}

const tropeNoteInfoButton =
  document.getElementById("tropeNoteInfoButton");

if (tropeNoteInfoButton) {

  tropeNoteInfoButton.onclick =
    async function(event) {

      event.stopPropagation();

    await openInfoPopupFromJson(
  "TropeNoteInfo.json"
);

const popup =
  document.getElementById("activeFileInfoPopup");

popup.style.display = "block";
popup.style.zIndex = "400000";
popup.style.background = "yellow";

      document.getElementById("activeFileInfoPopup")
        .style.zIndex = "300000";

    };

}const activeFileTitleBox =
  document.getElementById("activeFileViewerTitle");

 // loadParshaRepositoryIndex();
});

document.addEventListener("click", function(event) {

  const titleBox =
    event.target.closest("#activeFileViewerTitle");

  if (!titleBox) {
    return;
  }

  viewLyricsMode = !viewLyricsMode;

  toggleLyricsDisplayRows();

});
async function loadParshaRepositoryIndex() {
 ipadTrace("ENTER loadParshaDirectory");
  try {
    const url =
      "ParshaRepository/index.json?v=" +
      new Date().getTime();

    const response = await fetch(url, {
      cache: "no-store"
    });
ipadTrace("FETCH returned status=" + response.status + " ok=" + response.ok);
    if (!response.ok) {
      alert("Could not load ParshaRepository/index.json. Status: " + response.status);
      return;
    }
ipadTrace("ABOUT TO parse index.json");
    activeFiles = await response.json();

  } catch (err) {
    console.error(err);
    alert("Error loading Parsha repository index: " + err.message);
  }
}

function populateActiveFilesSelect(fileNames, includeLocalChoice) {
  const select = document.getElementById("activeFilesSelect");
  select.innerHTML = "";

  fileNames.forEach(function(fileName) {
    const opt = document.createElement("option");
    opt.value = fileName;
    opt.textContent = fileName;
    select.appendChild(opt);
  });

  if (includeLocalChoice) {
    const localOpt = document.createElement("option");
    localOpt.value = "__LOCAL__";
    localOpt.textContent = "Local";
    select.appendChild(localOpt);

    const githubOpt = document.createElement("option");
    githubOpt.value = "__GITHUB__";
    githubOpt.textContent = "GitHub";
    select.appendChild(githubOpt);
  }
}

async function chooseLocalParshaRepositoryFolder() {
  if (!("showDirectoryPicker" in window)) {
    alert(
      "Local folder selection requires a browser that supports the directory picker."
    );
    return null;
  }

  try {
    return await window.showDirectoryPicker({
      mode: "read"
    });
  } catch (err) {
    if (err && err.name === "AbortError") {
      return null;
    }
    throw err;
  }
}

// Persist the directory handle, not a machine-specific path.
let localFolderStack = [];
let savedLocalFolder = null;
let localFolderReady = false;
function localFolderStorage(write, handle) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("TropePlayerLocal", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("folders");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("folders", write ? "readwrite" : "readonly");
      const store = tx.objectStore("folders");
      const op = write ? store.put(handle, "LocalParshaFolder") : store.get("LocalParshaFolder");
      tx.oncomplete = () => { db.close(); resolve(op.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
const localFolderRestore = localFolderStorage(false).then(handle => {
  savedLocalFolder = handle || null;
}).catch(err => console.warn("Local folder restore:", err)).finally(() => { localFolderReady = true; });

async function renderLocalFolder() {
  const folder = localFolderStack.at(-1);
  const select = document.getElementById("activeFilesSelect");
  const files = new Map(), dirs = new Map();
  for await (const [name, handle] of folder.entries()) {
    if (handle.kind === "directory") dirs.set(name, handle);
    else files.set(name, handle);
  }
  localParshaFiles = files;
  localPortionHandles = dirs;
  select.replaceChildren();
  const add = (value, label) => { const o = document.createElement("option"); o.value = value; o.textContent = label; select.appendChild(o); };
  add("", "Select a folder or JSON file");
  if (localFolderStack.length > 1) add("__LOCAL_UP__", "[Parent folder]");
  for (const name of [...dirs.keys()].sort((a,b) => a.localeCompare(b))) add("dir:" + name, "[Folder] " + name);
  for (const name of [...files.keys()].filter(n => /\.json$/i.test(n)).sort((a,b) => a.localeCompare(b))) add(name, name);
  document.getElementById("localFolderControls").hidden = false;
  document.getElementById("localFolderPath").textContent = localFolderStack.map(d => d.name).join(" / ");
  select.onchange = async () => {
    try {
      if (select.value === "__LOCAL_UP__") { localFolderStack.pop(); await renderLocalFolder(); }
      else if (select.value.startsWith("dir:")) { localFolderStack.push(dirs.get(select.value.slice(4))); await renderLocalFolder(); }
    } catch (err) { alert("Local folder: " + err.message); }
  };
}
async function activateLocalParshaRepository(change = false) {
  try {
    // Restore is initiated at script load, before the user's selection gesture.
    let handle = change ? null : savedLocalFolder;
    if (!handle) handle = await chooseLocalParshaRepositoryFolder();
    else if (await handle.queryPermission({mode:"read"}) !== "granted" &&
             await handle.requestPermission({mode:"read"}) !== "granted") return false;
    if (!handle) return false;
    savedLocalFolder = handle;
    try { await localFolderStorage(true, handle); } catch (err) { console.warn("Folder could not be saved:", err); alert("Folder selected, but browser storage could not save it for next time."); }
    localFolderStack = [handle];
    parshaRepositorySource = "local";
    await renderLocalFolder();
    return true;
  } catch (err) { alert("Local folder: " + err.message); return false; }
}
async function prepareLocalFile() {
  const folder = localFolderStack.at(-1);
  localAudioDirectoryHandle = folder;
  localLineAudioFiles = new Map();
  localSourceCatalog = null;
  localSelectedPortion = folder.name;
  // Preserve legacy layouts with WAVs beside the ParshaRepository folder.
  const audioFolders = [folder];
  if (folder.name.toLowerCase() === "parsharepository" && localFolderStack.length > 1) {
    audioFolders.push(localFolderStack.at(-2));
    localSelectedPortion = localFolderStack.at(-2).name;
  }
  for (const dir of audioFolders) for await (const [name, handle] of dir.entries()) {
    if (handle.kind === "file" && /\.wav$/i.test(name) && !localLineAudioFiles.has(name.toLowerCase())) localLineAudioFiles.set(name.toLowerCase(), handle);
  }
  for (const dir of [...localFolderStack].reverse()) {
    for await (const [name, handle] of dir.entries()) {
      if (handle.kind === "file" && /^HH_[^/]+\.json$/i.test(name)) {
        try { const data = JSON.parse(await (await handle.getFile()).text()); if (Array.isArray(data.readings)) { localSourceCatalog = data; break; } } catch (err) { console.warn(err); }
      }
    }
    if (localSourceCatalog) break;
  }
}

function getLocalFullTracks() {
  if (parshaRepositorySource !== "local" || !localSourceCatalog || !localSelectedPortion) return null;
  const reading = localSourceCatalog.readings.find(r =>
    String(r.id || r.name || "").toLowerCase() === localSelectedPortion.toLowerCase() ||
    (Array.isArray(r.aliases) && r.aliases.some(alias =>
      String(alias).toLowerCase() === localSelectedPortion.toLowerCase()))
  );
  const full = reading?.aliyot?.find(a => String(a.num).toLowerCase() === "full");
  return Array.isArray(full?.tracks) && full.tracks.length ? full.tracks : null;
}

function resetLocalPlaybackAfterFailure() {
  // Local-mode only: leave portion, verse text, and directory handles intact.
  if (parshaRepositorySource !== "local") return;
  playAllEnable = false;
  if (localMp3StopTimer) clearInterval(localMp3StopTimer);
  localMp3StopTimer = null;
  player.pause();
  player.onended = null;
  player.onerror = null;
  player.onloadedmetadata = null;
  if (playAllResolve) {
    const resolvePending = playAllResolve;
    playAllResolve = null;
    resolvePending();
  }
  clearLyricsPlayingHighlight();
  const popup = document.getElementById("hebrewLinePopup");
  if (popup) popup.style.display = "none";
  setPlayAllButtonStopped();
  audioPlaybackMode = null;
}
function localNoAudio() {
  resetLocalPlaybackAfterFailure();
  alert("Selected audio playback not available. Please select Pocket Torah.");
}
function selectedAudioUnavailable() {
  resetLocalPlaybackAfterFailure();
  alert("Selected audio playback not available. Please select Pocket Torah.");
}
function sourceCredit(sourceId, fallback) {
  const source = sourceId && lyricsSourcesCatalog?.[String(sourceId).toUpperCase()];
  return source ? [source.name, source.location].filter(Boolean).join(" — ") : (fallback || sourceId || "");
}
// Place attribution beside the currently playing lyrics row, not at fixed page coordinates.
let attributionAnchorLine = null;
let attributionPositionQueued = false;
function positionLyricsAttribution(lineNumber) {
  const popup = document.getElementById("hebrewLinePopup");
  const row = document.querySelector('.active-file-lyrics-row[data-line-number="' + lineNumber + '"]');
  if (!popup || !row || popup.style.display === "none") return;
  attributionAnchorLine = lineNumber;
  popup.style.position = "fixed";
  popup.style.visibility = "hidden"; // Measure even if a prior position was hidden.
  const rect = row.getBoundingClientRect();
  const height = popup.getBoundingClientRect().height;
  const gap = 10;
  const margin = 8;
  const button = document.getElementById("playAllLyricsBtn");
  const buttonRect = button?.getBoundingClientRect();
  // Protect the Stop/Play All button, as well as the playing verse.
  // Only a visible button can obstruct a viewport-fixed popup.
  const protectedRects = [rect];
  if (buttonRect && buttonRect.width && buttonRect.height &&
      buttonRect.bottom > 0 && buttonRect.top < window.innerHeight) {
    protectedRects.push(buttonRect);
  }
  const intersects = (top, protectedRect) =>
    top < protectedRect.bottom + gap && top + height > protectedRect.top - gap;
  const clear = top =>
    top >= margin && top + height <= window.innerHeight - margin &&
    protectedRects.every(r => !intersects(top, r));

  // Prefer above the verse, unless this obscures the Play All/Stop control.
  // When that happens, put the credit below the verse AND the control.
  const above = rect.top - gap - height;
  const below = Math.max(rect.bottom, buttonRect && protectedRects.includes(buttonRect)
    ? buttonRect.bottom : rect.bottom) + gap;
  let top = clear(above) ? above : clear(below) ? below : null;
  if (top === null) {
    // Try the remaining available space above both protected elements.
    const upper = Math.min(...protectedRects.map(r => r.top)) - gap - height;
    if (clear(upper)) top = upper;
  }
  if (top === null) return; // Never cover the active verse or Stop button.
  popup.style.top = top + "px";
  popup.style.visibility = "visible";
}
function queueLyricsAttributionPosition() {
  if (attributionPositionQueued) return;
  attributionPositionQueued = true;
  requestAnimationFrame(() => {
    attributionPositionQueued = false;
    const popup = document.getElementById("hebrewLinePopup");
    if (attributionAnchorLine !== null && popup?.style.display === "block")
      positionLyricsAttribution(attributionAnchorLine);
  });
}
window.addEventListener("scroll", queueLyricsAttributionPosition, true);
window.addEventListener("resize", queueLyricsAttributionPosition);
function setSourcePlaybackCredit(lineNumber, sourceId, fallback) {
  const box = document.getElementById("hebrewLineText");
  const popup = document.getElementById("hebrewLinePopup");
  // This routine is used for source MP3 playback, not WAV or Pocket Torah.
  const portionName = document.getElementById("activeFileViewerTitle")?.textContent.trim() || "";
  const isHHTrope = /^HH_/i.test(portionName) && !usePocketTorah;
  const renderCredit = () => {
    if (!box) return;
    box.textContent = "Audio playback for line " + lineNumber + " — " + sourceCredit(sourceId, fallback);
    if (isHHTrope) {
      box.appendChild(document.createElement("br"));
      box.appendChild(document.createTextNode("High Holiday Trope"));
    }
  };
  renderCredit();
  if (popup) {
    popup.style.display = "block";
    positionLyricsAttribution(lineNumber);
  }
  // Refresh if the asynchronous shared catalog has not yet arrived.
  if (!lyricsSourcesCatalog) lyricsSourcesReady.then(() => {
    if (popup?.style.display === "block") {
      renderCredit();
      positionLyricsAttribution(lineNumber);
    }
  });
}
function localMp3Credit(lineNumber) {
  setSourcePlaybackCredit(lineNumber, localSourceCatalog?.source, localSourceCatalog?.sourceName);
}

function stopLocalMp3Segment() {
  if (localMp3StopTimer) clearInterval(localMp3StopTimer);
  localMp3StopTimer = null;
  player.pause();
  player.onended = null;
  player.onerror = null;
}
async function playLocalMp3Track(track) {
  if (!track || !track.audioUrl || !Number.isFinite(Number(track.start))) throw new Error("Invalid MP3 track");
  stopLocalMp3Segment();
  return new Promise((resolve,reject) => {
    let finished = false;
    function finish(error) {
      if (finished) return;
      finished = true;
      onlineMp3Cancel = null;
      if (localMp3StopTimer) clearInterval(localMp3StopTimer);
      localMp3StopTimer = null;
      player.pause(); player.onended = null; player.onerror = null;
      error ? reject(error) : resolve();
    }
    if (parshaRepositorySource === "github" && onlineHHCatalog) onlineMp3Cancel = () => finish();
    player.onerror = () => finish(new Error("MP3 playback failed"));
    player.onended = () => finish();
    player.src = track.audioUrl;
    player.load();
    const begin = () => {
      try { player.currentTime = Number(track.start); }
      catch (err) { finish(err); return; }
      player.play().catch(finish);
      if (track.end != null && Number.isFinite(Number(track.end))) {
        localMp3StopTimer = setInterval(() => {
          if (player.currentTime >= Number(track.end)) finish();
        }, 60);
      }
    };
    if (player.readyState >= 1) begin();
    else player.addEventListener("loadedmetadata", begin, {once:true});
  });
}
async function playLocalLyricsLine(lineNumber) {
  const tracks = getLocalFullTracks();
  const track = tracks?.find(t => Number(t.lineNumber) === lineNumber);
  const sectionName = document.getElementById("activeFileViewerTitle").textContent.trim();
  const wavPath = audioPath + encodeURIComponent(sectionName) + "/" + encodeURIComponent(sectionName + "_line" + lineNumber + ".wav");
  try {
    if (!tracks) {
      if (!getLocalLineAudioFilename(lineNumber)) { localNoAudio(); return; }
      showTropeTrainerCreditLine(lineNumber);
      await playTropeTrainerLineAudio(wavPath, lineNumber);
      return; // WAV event handlers finish playback asynchronously.
    }
    try {
      if (!track) throw new Error("Line missing from Full catalog");
      localMp3Credit(lineNumber);
      await playLocalMp3Track(track);
    } catch (err) {
      console.error("Local MP3 playback failed:", err);
      if (getLocalLineAudioFilename(lineNumber) &&
          confirm("MP3 playback failed. Local WAV files are available. Use WAV playback instead?")) {
        showTropeTrainerCreditLine(lineNumber);
        await playTropeTrainerLineAudio(wavPath, lineNumber);
        return;
      }
      localNoAudio();
      return;
    }
    clearLyricsPlayingHighlight();
    document.getElementById("hebrewLinePopup").style.display = "none";
    audioPlaybackMode = null;
  } catch (err) {
    console.error("Local line playback error:", err);
    localNoAudio();
  }
}

// Online HH lookup is optional; only the explicitly selected portion can enable it.
async function loadOnlineHHForPortion(portionName) {
  onlinePlaybackGeneration++;
  if (onlineMp3Cancel) onlineMp3Cancel();
  onlineHHSource = null;
  onlineHHDisplayName = null;
  onlineHHCatalog = null;
  onlineHHReading = null;
  if (parshaRepositorySource !== "github") return;
  const pointer = await readParshaRepositoryJson(portionName + "_Source.json", true);
  if (!pointer) return; // Existing WAV route, unchanged.
  const source = String(pointer.source || "").trim().toUpperCase();
  if (!/^[A-Z0-9_-]+$/.test(source)) throw new Error("Invalid source pointer for " + portionName);
  const response = await fetch("HH_" + source + ".json?v=" + Date.now(), {cache:"no-store"});
  if (!response.ok) throw new Error("HH_" + source + ".json unavailable (HTTP " + response.status + ")");
  const catalog = await response.json();
  if (String(catalog.source || "").toUpperCase() !== source || !Array.isArray(catalog.readings))
    throw new Error("Invalid HH catalog for " + source);
  const reading = catalog.readings.find(r =>
    String(r.id || r.name || "").toLowerCase() === portionName.toLowerCase() ||
    (Array.isArray(r.aliases) && r.aliases.some(alias =>
      String(alias).toLowerCase() === portionName.toLowerCase()))
  );
  if (!reading) throw new Error("Reading " + portionName + " not found in HH_" + source + ".json");
  onlineHHSource = source;
  onlineHHDisplayName = String(pointer.sourceName || catalog.sourceName || source).trim();
  onlineHHCatalog = catalog;
  onlineHHReading = reading;
  console.log("[HH Online]", portionName, source, catalog.playbackType);
}
function onlineHHTracks() {
  if (!onlineHHReading) return null;
  const full = onlineHHReading.aliyot?.find(a => String(a.num).toLowerCase() === "full");
  return Array.isArray(full?.tracks) ? full.tracks : null;
}
function onlineHHIsTimed() {
  return !!onlineHHCatalog && onlineHHCatalog.playbackType === "mp3-sequential-segments";
}
function onlineHHUnavailable(message) {
  console.error("[HH Online]", message);
  clearLyricsPlayingHighlight();
  const popup = document.getElementById("hebrewLinePopup");
  if (popup) popup.style.display = "none";
  audioPlaybackMode = null;
  alert(message);
}
async function playOnlineHHLine(lineNumber) {
  if (!onlineHHIsTimed()) {
    onlineHHUnavailable("The " + onlineHHSource + " playback engine is not yet implemented in TropePlayer.");
    return;
  }
  const track = onlineHHTracks()?.find(t => Number(t.lineNumber) === lineNumber);
  if (!track) { onlineHHUnavailable("No " + onlineHHSource + " recording for line " + lineNumber); return; }
  const generation = ++onlinePlaybackGeneration;
  try {
    localMp3CreditOnline(lineNumber);
    await playLocalMp3Track(track);
  } catch (err) {
    if (generation === onlinePlaybackGeneration) onlineHHUnavailable("Online HH audio failed: " + err.message);
  } finally {
    if (generation === onlinePlaybackGeneration) {
      clearLyricsPlayingHighlight();
      const popup = document.getElementById("hebrewLinePopup");
      if (popup) popup.style.display = "none";
      audioPlaybackMode = null;
    }
  }
}
function localMp3CreditOnline(lineNumber) {
  setSourcePlaybackCredit(lineNumber, onlineHHSource, onlineHHDisplayName || onlineHHCatalog?.sourceName);
}

async function readParshaRepositoryJson(fileName, optionalFile) {
  if (parshaRepositorySource === 'alternateGithub') {
    const path = githubRepositoryPaths.includes(fileName) ? fileName :
      githubRepositoryPaths.find(p => p.toLowerCase() === fileName.toLowerCase());
    if (!path) {
      if (optionalFile) return null;
      throw new Error('GitHub file not found: ' + fileName);
    }
    const url = 'https://raw.githubusercontent.com/' + encodeURIComponent(githubRepositoryAccount) +
      '/TropeJSON/main/' + path.split('/').map(encodeURIComponent).join('/');
    const response = await fetch(url, {cache: 'no-store'});
    if (!response.ok) {
      if (optionalFile && response.status === 404) return null;
      throw new Error('Could not load ' + path + ': HTTP ' + response.status);
    }
    return response.json();
  }

  if (parshaRepositorySource === "local") {
    const localFile = localParshaFiles.get(fileName) || localParshaFiles.get([...localParshaFiles.keys()].find(n => n.toLowerCase() === fileName.toLowerCase()));

    if (!localFile) {
      if (optionalFile) {
        return null;
      }
      throw new Error("Could not find local file " + fileName);
    }

    const file = await localFile.getFile();
    const parsed = JSON.parse(await file.text());
    console.log("[Parsha] Source: LOCAL; Loaded:", fileName);
    return parsed;
  }

  const response = await fetch(
    "ParshaRepository/" +
    encodeURIComponent(fileName) +
    "?v=" +
    Date.now(),
    { cache: "no-store" }
  );

  if (!response.ok) {
    if (optionalFile) {
      return null;
    }
    throw new Error(
      "Could not load " + fileName + ". Status: " + response.status
    );
  }

  const parsed = await response.json();
  console.log("[Parsha] Source: GITHUB; Loaded: ParshaRepository/" + fileName);
  return parsed;
}

// Alternate GitHub repository selection: independent of the normal file loader.
let githubSelectorBusy = false;
let githubRepositoryPaths = [];
let githubRepositoryAccount = null;
let githubOuterSelectionHandler = null;

function requestGitHubAccount() {
  return new Promise(resolve => {
    const popup = window.open('GitHubAccount.html', 'GitHubAccount', 'width=620,height=420');
    if (!popup) { alert('Please allow the GitHub account popup.'); resolve(null); return; }
    let timer, grace;
    function finish(name) {
      window.removeEventListener('message', receive);
      clearInterval(timer); clearTimeout(grace);
      resolve(name);
    }
    function receive(event) {
      if (event.origin !== location.origin || event.source !== popup ||
          event.data?.type !== 'TropePlayer.GitHubAccount') return;
      finish(event.data.status === 'confirmed' ? event.data.accountName : null);
    }
    window.addEventListener('message', receive);
    timer = setInterval(() => {
      if (popup.closed) { clearInterval(timer); grace = setTimeout(() => finish(null), 500); }
    }, 100);
  });
}

async function queryGitHubRepositoryPaths(account) {
  const base = 'https://api.github.com/repos/' + encodeURIComponent(account) + '/TropeJSON';
  async function get(url, missingMessage) {
    const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (response.status === 404) throw new Error(missingMessage);
    if (response.status === 403 || response.status === 429) throw new Error('GitHub access restricted or API rate limit reached.');
    if (!response.ok) throw new Error('GitHub request failed: HTTP ' + response.status);
    return response.json();
  }
  await get(base, 'Public TropeJSON repository not found for ' + account + '.');
  const data = await get(base + '/git/trees/main', 'The main branch was not found in TropeJSON.');
  if (data.truncated || !Array.isArray(data.tree)) throw new Error('GitHub did not return a complete repository file list.');
  return data.tree.filter(item => item.type === 'blob' && !item.path.includes('/') && /\.json$/i.test(item.path))
    .map(item => item.path).sort((a,b) => a.localeCompare(b));
}

async function startGitHubPortionSelection() {
  if (githubSelectorBusy) return;
  githubSelectorBusy = true;
  githubRepositoryPaths = [];
  githubRepositoryAccount = null;
  closeActiveFilesSelector();
  try {
    const account = await requestGitHubAccount();
    if (!account) return;
    if (typeof account !== 'string' || account.length > 39 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(account)) throw new Error('Invalid GitHub account name.');
    const paths = await queryGitHubRepositoryPaths(account);
    const portions = paths.filter(path => !/_lyrics\.json$/i.test(path));
    if (!portions.length) { alert('No portion JSON files found in the TropeJSON repository.'); return; }
    githubRepositoryAccount = account;
    githubRepositoryPaths = paths;
    const select = document.getElementById('activeFilesSelect');
    select.innerHTML = '';
    for (const path of portions) {
      const option = document.createElement('option');
      option.value = path;
      option.textContent = path.replace(/\.json$/i, '');
      select.appendChild(option);
    }
    githubOuterSelectionHandler = select.onchange;
    select.onchange = null;
    parshaRepositorySource = 'alternateGithub';
    document.getElementById('activeFilesPopup').style.display = 'block';
  } catch (error) {
    alert('GitHub selection: ' + error.message);
  } finally { githubSelectorBusy = false; }
}

async function openActiveFilesSelector(
  useEditMode = false
) {

  editExistingMode = useEditMode;

  if (!startupModeSelected) {
    return;
  }

  ipadTrace(
    "ENTER openActiveFilesSelector"
  );

  const popup =
    document.getElementById(
      "activeFilesPopup"
    );

  const select =
    document.getElementById(
      "activeFilesSelect"
    );

  // Each new Active Files session begins with GitHub and the Local option.
  // The local folder remains active only during the current loading session.
  parshaRepositorySource = "github";
  githubRepositoryAccount = null;
  githubRepositoryPaths = [];
  githubOuterSelectionHandler = null;
  document.getElementById("localFolderControls").hidden = true;
  localParshaFiles = new Map();
  localAudioDirectoryHandle = null;
  localLineAudioFiles = new Map();
  localSourceCatalog = null;
  localPortionHandles = new Map();
  localSelectedPortion = null;
  if (localAudioObjectUrl) {
    URL.revokeObjectURL(localAudioObjectUrl);
    localAudioObjectUrl = null;
  }
  await loadParshaRepositoryIndex();

  if (
    !activeFiles ||
    activeFiles.length === 0
  ) {
    alert(
      "No active files were loaded from index.json."
    );
    return;
  }

  populateActiveFilesSelect(
    activeFiles,
    true
  );

  select.onchange =
    async function() {

      if (select.value === "__GITHUB__") {
        await startGitHubPortionSelection();
        return;
      }

      if (
        select.value !== "__LOCAL__"
      ) {
        return;
      }

      const localActivated =
        await activateLocalParshaRepository();

      /*
        If the user cancels the directory
        picker, remain in GitHub mode.
      */
      if (!localActivated) {

        parshaRepositorySource =
          "github";

        await loadParshaRepositoryIndex();

        populateActiveFilesSelect(
          activeFiles,
          true
        );
      }
    };

  document.getElementById("changeLocalFolderBtn").onclick = () => activateLocalParshaRepository(true);
  popup.style.display = "block";
}

function resetGitHubSecondarySelection() {
  if (parshaRepositorySource !== "alternateGithub") return;
  parshaRepositorySource = "github";
  githubRepositoryAccount = null;
  githubRepositoryPaths = [];
  populateActiveFilesSelect(activeFiles, true);
  document.getElementById("activeFilesSelect").onchange = githubOuterSelectionHandler;
  githubOuterSelectionHandler = null;
  editExistingMode = false;
}

function closeActiveFilesSelector(preserveLoadedSource = false) {
  document.getElementById("activeFilesPopup").style.display = "none";
  if (preserveLoadedSource !== true) resetGitHubSecondarySelection();
}
function populateBluePanelFromFile(data) {

  const sourceLines =
    data.lines || data.lineItems || data;

  if (!sourceLines || sourceLines.length === 0) {
    alert("Selected file does not contain editable line data.");
    return;
  }

  lineItems = sourceLines.map(function(lineItem, index) {
    return {
      id: Date.now() + index + Math.random(),
      tropes: lineItem.tropes || []
    };
  });

  activeLineIndex = 0;

  showBluePanel();
  renderBluePanel();

  console.log(
    "Blue panel populated from existing file."
  );
}
async function loadPocketTorahAudioDurationFromElement(audioPath) {
  return await new Promise(function(resolve, reject) {
    const audio = document.createElement("audio");

    audio.preload = "metadata";
    audio.src = audioPath;

    audio.onloadedmetadata = function() {
      resolve(audio.duration);
    };

    audio.onerror = function() {
      reject(
        new Error(
          "Could not load Pocket Torah audio metadata: " +
          audioPath
        )
      );
    };
  });
}

async function loadSelectedActiveFile() {
 ipadTrace("ENTER SelectedActiveFile");
  const selectedFile = document.getElementById("activeFilesSelect").value;

  if (selectedFile === "__LOCAL__") { await activateLocalParshaRepository(); return; }
  if (selectedFile === "__GITHUB__") {
    await startGitHubPortionSelection();
    return;
  }

  if (!selectedFile) {
    alert("No file selected.");
    return;
  }
 const jsonFile =
    /\.json$/i.test(selectedFile)
      ? selectedFile
      : selectedFile + ".json";

  try {
    if (parshaRepositorySource === "local") {
      if (!/\.json$/i.test(selectedFile) || /_lyrics/i.test(selectedFile) || /^index\.json$/i.test(selectedFile)) {
        alert("Please select a Trope JSON file, not a Lyrics or index JSON file.");
        return;
      }
      await prepareLocalFile();
    }
console.log("selectedFile =", selectedFile);
console.log("jsonFile =", jsonFile);
    const data =
      await readParshaRepositoryJson(jsonFile, false);
// Test Diag

const lyricsData =
  await loadMatchingLyricsFile(selectedFile);

// Resolve optional online source pointer only; local directory behavior is unchanged.
await loadOnlineHHForPortion(selectedFile.replace(/\.json$/i, ""));

if (!editExistingMode) {
  displayVowels = confirm(
    "Confirm displaying vowels on YHVH if contained in source reference.\n\nClick Cancel to omit vowels."
  );
}

ptEnabled = false;
usePocketTorah = false;
ptParshaName = "";
ptLineData = [];
ptPlaybackSegments = [];
pocketTorahCheckbox.checked = false;
pocketTorahControl.style.display = "none";

if (
  lyricsData &&
  typeof lyricsData.title === "string" &&
  lyricsData.title.endsWith("-PT")
) {
  ptEnabled = true;
  ptParshaName = lyricsData.title.slice(0, -3);

  // A newly loaded PT Lyrics file defines a new Pocket Torah reading.
  // PT.js owns the reset/source policy; TropePlayer owns this reset trigger.
  await PocketTorah.resetSourceForNewReading();

  const preparedPocketTorah =
    await PocketTorah.runWithSourceFallback(function() {
      return PocketTorah.preparePlaybackData(
        ptParshaName,
        lyricsData.lines,
        loadPocketTorahAudioDurationFromElement
      );
    });

  ptLineData = preparedPocketTorah.lineData;
  ptPlaybackSegments = preparedPocketTorah.playbackSegments;

  pocketTorahControl.style.display = "";

  console.log(
    "Pocket Torah portion:",
    ptParshaName
  );

  console.log(
    "Pocket Torah lines:",
    ptLineData
  );
}

buildActiveLyricsLines(lyricsData);
const preserveLoadedSource = !editExistingMode;
if (editExistingMode) {

  populateBluePanelFromFile(data);

  editExistingMode = false;

} else {

  openActiveFileViewer(parshaRepositorySource === "alternateGithub" ? selectedFile.split("/").pop().replace(/\.json$/i, "") : selectedFile, data);

}

closeActiveFilesSelector(preserveLoadedSource);

  } catch (err) {
    console.error(err);
    alert("Error loading selected active file.");
  }
}
async function loadMatchingLyricsFile(selectedFile) {

ipadTrace("ENTER loadMatchingLyrcsFile");
const baseName =
  /\.json$/i.test(selectedFile)
    ? selectedFile.replace(/\.json$/i, "")
    : selectedFile;


  const lyricsFile =
  baseName + "_Lyrics.json";

console.log("selectedFile for lyrics =", selectedFile);
console.log("lyricsFile =", lyricsFile);

  try {
    const lyricsData =
      await readParshaRepositoryJson(lyricsFile, true);

    if (!lyricsData) {
      console.warn("No matching lyrics file found:", lyricsFile);
      return null;
    }

    return lyricsData;

  } catch (err) {
    console.warn("Error loading lyrics file:", lyricsFile, err);
    return null;
  }
}

// World ORT direct, source-hosted individual verse playback (Alt+Click).
// Keep explicit biblical references separate from the display's sequential line numbers.
const ortVerseBase = "https://scrollscraper.adatshalom.net/ORT_MP3s.recoded";
let ortLyricsVerseReferences = [];
const ortBookNumbers = {
  GE: 1, GEN: 1, GENESIS: 1, BERESHIT: 1,
  EX: 2, EXO: 2, EXODUS: 2, SHEMOT: 2,
  LE: 3, LEV: 3, LEVITICUS: 3, VAYIKRA: 3,
  NU: 4, NUM: 4, NUMBERS: 4, BAMIDBAR: 4,
  DE: 5, DEU: 5, DEUT: 5, DEUTERONOMY: 5, DEVARIM: 5
};
function parseOrtVerseReference(value) {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^([A-Za-z]+)\s*[:. ]\s*(\d+)\s*[:.]\s*(\d+)$/);
  if (!match) return null;
  const book = ortBookNumbers[match[1].toUpperCase()];
  const chapter = Number(match[2]);
  const verse = Number(match[3]);
  if (!book || chapter < 1 || chapter > 99 || verse < 1 || verse > 99) return null;
  return { book, chapter, verse };
}
function getOrtVerseUrl(lineNumber) {
  const ref = ortLyricsVerseReferences[lineNumber];
  if (!ref) return null;

  const filename = String(ref.chapter).padStart(2, "0") +
    String(ref.verse).padStart(2, "0") + ".mp3";

  // Exodus chapter 40 is hosted in this TropePlayer repository.
  // Other verses retain the existing World ORT source URL.
  if (ref.book === 2 && ref.chapter === 40) {
    return "https://trope.isokie.com/Exodus40/" + filename;
  }

  return ortVerseBase + "/t" + ref.book + "/" + filename;
}
function playOrtLyricsVerse(lineNumber) {
  const url = getOrtVerseUrl(lineNumber);
  if (!url) {
    alert("World ORT playback requires a biblical reference (for example EX:20:03) in this lyrics line's JSON. The display line number is not a verse reference.");
    return;
  }
  audioPlaybackMode = "lyrics";
  clearLyricsPlayingHighlight();
  const row = document.querySelector('.active-file-lyrics-row[data-line-number="' + lineNumber + '"]');
  row?.querySelector(".active-file-lyrics-box")?.classList.add("lyrics-playing");
  const popup = document.getElementById("hebrewLinePopup");
  const message = document.getElementById("hebrewLineText");
  message.style.fontSize = "24px";
  message.textContent = "Audio playback for line " + lineNumber + " — World ORT © 1997";
  popup.style.display = "block";
  positionLyricsAttribution(lineNumber);
  player.pause();
  player.onended = null;
  player.onerror = null;
  player.src = url;
  player.onended = () => {
    clearLyricsPlayingHighlight();
    popup.style.display = "none";
    audioPlaybackMode = null;
  };
  player.onerror = () => {
    console.error("World ORT MP3 unavailable:", url, player.error);
    alert("World ORT recording unavailable for this verse.");
    clearLyricsPlayingHighlight();
    popup.style.display = "none";
    audioPlaybackMode = null;
  };
  player.play().catch(err => {
    console.error("World ORT playback failed:", err);
    alert("World ORT playback could not start.");
    clearLyricsPlayingHighlight();
    popup.style.display = "none";
    audioPlaybackMode = null;
  });
}

function buildActiveLyricsLines(lyricsData) {
  activeLyricsLines = [];
  ortLyricsVerseReferences = [];

  if (!lyricsData || !lyricsData.lines) {
    return;
  }

  lyricsData.lines.forEach(function(lineItem, lineIndex) {
    const lineNumber = lineItem.line || lineIndex + 1;

    activeLyricsLines[lineNumber] =
      lineItem.words || [];
    // Only explicit, unambiguous verse references qualify; never assume Line-N = verse N.
    ortLyricsVerseReferences[lineIndex + 1] =
      parseOrtVerseReference(lineItem.ref) ||
      parseOrtVerseReference(lineItem.verseRef) ||
      parseOrtVerseReference(lineItem.lineName);
  });
}

function normalizeHebrewDisplayWord(hebrew) {

  if (!hebrew) return "";

  return String(hebrew)
    .trim()
    .replace(/\s*\u05C0/g, " \u05C0");   // pasik
}

function openActiveFileViewer(fileName, data) {
  viewLyricsMode = false;
  const overlay =
    document.getElementById("activeFileViewerOverlay");

  const titleBox =
    document.getElementById("activeFileViewerTitle");

  const linesContainer =
    document.getElementById("activeFileLinesContainer");
  titleBox.textContent =
    fileName.replace(".json", "");
document.getElementById("activeFileInfoIconHolder").innerHTML =
  buildInfoIconSvg();

document.getElementById("activeFileInfoIcon").onclick = function(event) {
  event.stopPropagation();

 openActiveFileInfoPopup();

};

  linesContainer.innerHTML = "";

  buildActiveFileLines(data);

  for (let lineNumber = 1; lineNumber < activeFileLines.length; lineNumber++) {

    if (!activeFileLines[lineNumber]) {
      continue;
    }

    const lineRow = document.createElement("div");
lineRow.className = "active-file-line-row";

lineRow.style.cursor = "pointer";

lineRow.onclick = function() {

  if (audioPlaybackMode !== null) {
    return;
  }

  audioPlaybackMode = "trope";

  if (document.getElementById("notePlaybackCheckbox").checked) {

    playActiveFileLine(lineNumber);

  } else {

    playSmooth(lineNumber);

  }

};
    const lineNumberBox = document.createElement("div");
    lineNumberBox.className = "active-file-line-number";
    lineNumberBox.textContent = lineNumber;

    const lineBox = document.createElement("div");
    lineBox.className = "active-file-line-box";

   lineBox.innerHTML =
  activeFileLines[lineNumber]
    .map(function(item) {

      return item.displayNames
        .map(function(name) {
          return formatTropeNameForDisplay(name);
        })
        .join("");

    })
    .join(" + ");

    lineRow.appendChild(lineNumberBox);
    lineRow.appendChild(lineBox);

    linesContainer.appendChild(lineRow);
const lyricsRow = document.createElement("div");
lyricsRow.className = "active-file-lyrics-row";
lyricsRow.dataset.lineNumber = lineNumber;

lyricsRow.onclick = function(event) {

  event.stopPropagation();
  if (audioPlaybackMode !== null) {
    return;
  }

  // Alt+Click plays the source-hosted World ORT MP3 for this biblical verse.
  // Ctrl takes precedence if both modifiers are pressed.
  if (event.altKey && !event.ctrlKey) {
    playOrtLyricsVerse(lineNumber);
    return;
  }

  // Deliberate private WAV override for a single lyrics line.
  // Ordinary clicks never initiate TropeTrainer WAV playback.
  if (event.ctrlKey) {
    audioPlaybackMode = "lyrics";
    const sectionName = document.getElementById("activeFileViewerTitle").textContent.trim();
    const wavPath = audioPath + encodeURIComponent(sectionName) + "/" +
      encodeURIComponent(sectionName + "_line" + lineNumber + ".wav");
    lyricsBox.classList.add("lyrics-playing");
    showTropeTrainerCreditLine(lineNumber);
    playTropeTrainerLineAudio(wavPath, lineNumber);
    return;
  }
  if (!usePocketTorah && (parshaRepositorySource === "github" || parshaRepositorySource === "alternateGithub") && !onlineHHCatalog) {
    selectedAudioUnavailable();
    return;
  }
  if (!usePocketTorah && parshaRepositorySource === "local" && !getLocalFullTracks() && !getLocalLineAudioFilename(lineNumber)) {
    selectedAudioUnavailable();
    return;
  }
  audioPlaybackMode = "lyrics";
if (usePocketTorah) {
  playPocketTorahAudio(lineNumber);
  return;
}

lyricsBox.classList.add("lyrics-playing");

  if (!onlineHHCatalog) showTropeTrainerCreditLine(lineNumber);

  const sectionName =
    document.getElementById("activeFileViewerTitle")
      .textContent
      .trim();

  const wavPath =
    audioPath +
    encodeURIComponent(sectionName) +
    "/" +
    encodeURIComponent(sectionName + "_line" + lineNumber + ".wav");

  if (parshaRepositorySource === "local") playLocalLyricsLine(lineNumber);
  else if (onlineHHCatalog) playOnlineHHLine(lineNumber);
  else { audioPlaybackMode = null; clearLyricsPlayingHighlight(); }

};

const lyricsBox = document.createElement("div");
lyricsBox.className = "active-file-lyrics-box";

lyricsBox.innerHTML = "";

if (activeLyricsLines[lineNumber]) {

  activeLyricsLines[lineNumber].forEach(function(wordItem, wordIndex) {

    const wordSpan = document.createElement("span");

    wordSpan.className = "lyrics-hebrew-word";

wordSpan.textContent =
  normalizeHebrewDisplayWord(
   displayVowels
          ? (wordItem.hebrew || "")
            : stripYHVHVowelsOnly(wordItem.hebrew || "")
  );

if (isYHVH(wordItem.hebrew)) {
  wordSpan.classList.add("yhvh-highlight");
}
    wordSpan.dataset.translit =
      wordItem.translit || "";

    wordSpan.dataset.wordIndex = wordIndex;if (!touchModeActive) {

wordSpan.onmouseenter = function(event) {
  const hoverBox = document.getElementById("tropeHoverBox");
  const rect = wordSpan.getBoundingClientRect();

  hoverBox.textContent =
    wordItem.translit || "[no transliteration]";

  hoverBox.style.position = "fixed";
  hoverBox.style.left =
    (rect.left + rect.width / 2) + "px";
  hoverBox.style.top =
    (rect.bottom + 8) + "px";

  hoverBox.style.transform = "translateX(-50%)";
  hoverBox.style.zIndex = "300000";
  hoverBox.style.display = "block";
};

wordSpan.onmousemove = function(event) {
  // Do nothing. Position stays centered under the word.
};

wordSpan.onmouseleave = function() {
  document.getElementById("tropeHoverBox").style.display = "none";
};}
if (touchModeActive) {

  let lyricsTouchTimer = null;

  wordSpan.addEventListener("touchstart", function(event) {

    const touch = event.touches[0];

    lyricsTouchTimer = setTimeout(function() {
    //alert("Touch timer fired");

 const hoverBox =
 document.getElementById("tropeHoverBox");

 hoverBox.textContent =
  "Translit: " + (wordItem.translit || "[blank]");

hoverBox.style.display = "block";
hoverBox.style.position = "fixed";

hoverBox.style.left =
  Math.max(10, touch.clientX - 120) + "px";

hoverBox.style.top =
  Math.max(10, touch.clientY - 90) + "px";

hoverBox.style.transform = "";
hoverBox.style.zIndex = "300000";
hoverBox.style.pointerEvents = "auto";
    }, 300);

  });

}

    lyricsBox.appendChild(wordSpan);

if (wordIndex < activeLyricsLines[lineNumber].length - 1) {

  const MAQAF = "\u05BE";

  const currentHebrew =
    (wordItem.hebrew || "").trim();

  const nextHebrew =
    (activeLyricsLines[lineNumber][wordIndex + 1].hebrew || "").trim();

  const suppressSpace =
    currentHebrew.endsWith(MAQAF) ||
    nextHebrew.startsWith(MAQAF);

  if (!suppressSpace) {
    lyricsBox.appendChild(
      document.createTextNode(" ")
    );
  }
}
  });
}

lyricsRow.appendChild(lyricsBox);
linesContainer.appendChild(lyricsRow);
  }
toggleLyricsDisplayRows();
  overlay.style.display = "block";
}

function playPocketTorahAll() {
  if (playPocketTorahAll.stopHandler) {

    player.pause();

    player.removeEventListener(
      "timeupdate",
      playPocketTorahAll.stopHandler
    );

       playPocketTorahAll.stopHandler = null;

    clearLyricsPlayingHighlight();

    document.getElementById(
      "hebrewLinePopup"
    ).style.display = "none";

    audioPlaybackMode = null;
    setPlayAllButtonStopped();

    return;
  }

audioPlaybackMode = "playAll";
  const segment =
    ptPlaybackSegments[0];

  if (!segment) {
    console.error(
      "Pocket Torah playback segment not found."
    );
audioPlaybackMode = null;
    return;
  }

  /*
    Remove an individual-verse stop handler
    if one is still attached.
  */
  if (playPocketTorahAudio.stopHandler) {
    player.removeEventListener(
      "timeupdate",
      playPocketTorahAudio.stopHandler
    );

    playPocketTorahAudio.stopHandler = null;
  }

  player.pause();

  player.src =
    segment.audioPath;

  player.currentTime =
    segment.startTime;
  highlightLyricsLineForPlayAll(1);
  scrollLyricsLineIntoView(1);
  showTropeTrainerCreditLine(1);

let currentLineNumber = 1;
playPocketTorahAll.stopHandler =
  function() {
    for (
      let lineIndex = currentLineNumber;
      lineIndex < ptLineData.length;
      lineIndex++
    ) {
      const nextLine =
        ptLineData[lineIndex];

      if (
        player.currentTime >=
        nextLine.startTime
      ) {
        currentLineNumber =
          lineIndex + 1;

        highlightLyricsLineForPlayAll(
          currentLineNumber
        );

        scrollLyricsLineIntoView(
          currentLineNumber
        );

        showTropeTrainerCreditLine(
          currentLineNumber
        );
      } else {
        break;
      }
    }
    if (
      player.currentTime >=
      segment.endTime
    ) {
      player.pause();

player.removeEventListener(
  "timeupdate",
  playPocketTorahAll.stopHandler
);

playPocketTorahAll.stopHandler = null;

clearLyricsPlayingHighlight();

document.getElementById(
  "hebrewLinePopup"
).style.display = "none";

audioPlaybackMode = null;
setPlayAllButtonStopped();
    }  };

player.addEventListener(
  "timeupdate",
  playPocketTorahAll.stopHandler
);
setPlayAllButtonRunning();
  player.play();

  console.log(
    "Pocket Torah Play All started:",
    segment
  );
}
function closeActiveFileViewer() {

  // Stop any playback using the normal audio player.
  stopPlayAllLyrics();

  // Remove any Pocket Torah individual-line stop handler.
  if (playPocketTorahAudio.stopHandler) {
    player.removeEventListener(
      "timeupdate",
      playPocketTorahAudio.stopHandler
    );

    playPocketTorahAudio.stopHandler = null;
  }

  // Remove any Pocket Torah Play All stop handler.
  if (playPocketTorahAll.stopHandler) {
    player.removeEventListener(
      "timeupdate",
      playPocketTorahAll.stopHandler
    );

    playPocketTorahAll.stopHandler = null;
  }

  // Stop Smooth trope playback if it is active.
  if (smoothSourceNode) {
    try {
      smoothSourceNode.stop();
    } catch (err) {
      console.warn(
        "Could not stop Smooth playback:",
        err
      );
    }

    smoothSourceNode = null;
  }

  // Clear any remaining audio callbacks.
  player.onended = null;
  player.onerror = null;

  // Restore playback to the idle state.
  audioPlaybackMode = null;

  clearLyricsPlayingHighlight();
  setPlayAllButtonStopped();

  document.getElementById(
    "hebrewLinePopup"
  ).style.display = "none";

  lineCount = 0;

  document.getElementById(
    "activeFileViewerOverlay"
  ).style.display = "none";

  resetGitHubSecondarySelection();
}
async function loadParshaFile(fileName) {
  try {
    const data =
      await readParshaRepositoryJson(fileName, false);

    // action here with the loaded file data
    console.log(data);
    return data;

  } catch (err) {
    console.error(err);
    alert("Could not load " + fileName);
    return null;
  }
}

function toggleLyricsDisplayRows() {

  lineCount = 0;

  const playBtn =
    document.getElementById("playAllLyricsBtn");

  document
    .querySelectorAll(".active-file-lyrics-row")
    .forEach(function(row) {

      if (viewLyricsMode) {
        row.style.display = "block";
        lineCount++;
      } else {
        row.style.display = "none";
      }

    });

  if (playBtn) {
    playBtn.style.display =
      viewLyricsMode ? "inline-block" : "none";
  }
}

function buildActiveFileLines(data) {
  const sourceLines = data.lines || data.lineItems || data;
  activeFileLines = [];
  sourceLines.forEach(function(item, lineIndex) {
    const lineNumber = lineIndex + 1;
    activeFileLines[lineNumber] = [];
    const tropes = item.tropes || item.value || item.line || [];
    for (let i = 0; i < tropes.length; i++) {
      let tropeName = tropes[i];
      if (tropeName.endsWith("*")) {
        const firstName =
          tropeName.replace("*", "");
        const secondName =
          tropes[i + 1];

        activeFileLines[lineNumber].push({
          displayNames: [firstName, secondName],
          playbackName: firstName + secondName
        });

        i++;

      } else {

        activeFileLines[lineNumber].push({
          displayNames: [tropeName],
          playbackName: tropeName
        });

      }

    }

  });

}

function playActiveFileLine(lineNumber) {

  const tropes = activeFileLines[lineNumber];

  if (!tropes || tropes.length === 0) {
    return;
  }

  showHebrewLineForPlayback(tropes);

  playTropeSequence(tropes)
    .then(function() {

      document.getElementById(
        "hebrewLinePopup"
      ).style.display = "none";
audioPlaybackMode = null;
    });
}

// The lyrics-view checkbox controls synthesized trope-note WAV playback only.
function tropePlaybackWavPath(playbackName, highHoliday) {
  return audioPath + encodeURIComponent(playbackName + (highHoliday ? "HH" : "") + ".wav");
}

async function playTropeSequence(tropes) {
  const highHoliday = document.getElementById("playbackHighHolidayCheckbox").checked;

  console.log("Starting trope sequence. Count:", tropes.length);
  console.log("Tropes array:", tropes);

  for (let i = 0; i < tropes.length; i++) {

    highlightHebrewTrope(i);

    const playbackName =
      tropes[i].playbackName;

   const wavFile =
  tropePlaybackWavPath(playbackName, highHoliday) +
  "?v=" +
  Date.now();

    console.log(
      "About to play index:",
      i,
      "playbackName:",
      playbackName,
      "wavFile:",
      wavFile
    );

    await playOneWav(wavFile);

    console.log(
      "Finished playing index:",
      i,
      "playbackName:",
      playbackName
    );
  }

  console.log("Completed full trope sequence.");

  highlightHebrewTrope(-1);
}

function playOneWav(wavFile) {
  return new Promise(function(resolve) {

    player.pause();

    player.onended = null;
    player.onerror = null;

    player.src = wavFile;
    player.load();

    player.onended = function() {
      resolve();
    };

    player.onerror = function() {
      console.error("Could not play:", wavFile, player.error);
      resolve();
    };

    const playPromise = player.play();

    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function(err) {
        console.error("player.play() failed:", wavFile, err);
        resolve();
      });
    }
  });
}
function showHebrewLineForPlayback(tropes) {

  const hebrewText =
    tropes
      .map(function(tropeName) {
        return hebrewTropeNames[tropeName] || tropeName;
      })
      .join("\u00A0\u00A0");

 const hebrewLineBox =
  document.getElementById("hebrewLineText");
hebrewLineBox.style.fontSize = "34px";
hebrewLineBox.innerHTML = "";

tropes.forEach(function(item, index) {
  const span = document.createElement("span");

span.textContent =
  item.displayNames
    .map(function(name) {
      return hebrewTropeNames[name] || name;
    })
    .join("");
  span.dataset.tropeIndex = index;

  span.className = "hebrew-trope-span";

  hebrewLineBox.appendChild(span);

  if (index < tropes.length - 1) {
    hebrewLineBox.appendChild(
      document.createTextNode("\u00A0\u00A0")
    );
  }

});

  document.getElementById("hebrewLinePopup").style.display =
    "block";
}

function highlightHebrewTrope(index) {

  document
    .querySelectorAll(".hebrew-trope-span")
    .forEach(function(span) {
      span.classList.remove("hebrew-trope-active");
    });

  const activeSpan =
    document.querySelector(
      '.hebrew-trope-span[data-trope-index="' + index + '"]'
    );

  if (activeSpan) {
    activeSpan.classList.add("hebrew-trope-active");
  }
}
const notePlaybackCheckbox =
  document.getElementById("notePlaybackCheckbox");

const smoothPlaybackCheckbox =
  document.getElementById("smoothPlaybackCheckbox");

const pocketTorahControl =
  document.getElementById("pocketTorahControl");

const pocketTorahCheckbox =
  document.getElementById("pocketTorahCheckbox");

pocketTorahCheckbox.addEventListener("change", function() {
  usePocketTorah = pocketTorahCheckbox.checked;
});

function playPocketTorahAudio(lineNumber) {

  const lineData =
    ptLineData[lineNumber - 1];

  if (!lineData) {
    console.error(
      "Pocket Torah line data not found:",
      lineNumber
    );
    return;
  }

  /*
    Remove the stop monitor from any previous
    Pocket Torah line playback.
  */
  if (playPocketTorahAudio.stopHandler) {
    player.removeEventListener(
      "timeupdate",
      playPocketTorahAudio.stopHandler
    );

    playPocketTorahAudio.stopHandler = null;
  }

  player.pause();

  player.src =
    lineData.audioPath;

  player.currentTime =
    lineData.startTime;

  /*
    Stop when this verse reaches its prepared
    Pocket Torah end time.
  */

  highlightLyricsLineForPlayAll(lineNumber);
  scrollLyricsLineIntoView(lineNumber);
  showTropeTrainerCreditLine(lineNumber);
  playPocketTorahAudio.stopHandler =
    function() {

      if (
        player.currentTime >=
        lineData.endTime
      ) {
        player.pause();

        player.removeEventListener(
          "timeupdate",
          playPocketTorahAudio.stopHandler
        );

               playPocketTorahAudio.stopHandler = null;

        clearLyricsPlayingHighlight();

        document.getElementById(
          "hebrewLinePopup"
        ).style.display = "none";

        audioPlaybackMode = null;
      }
    };

  player.addEventListener(
    "timeupdate",
    playPocketTorahAudio.stopHandler
  );

  player.play();

  console.log(
    "Pocket Torah line playback:",
    lineNumber,
    lineData
  );
}

notePlaybackCheckbox.addEventListener("change", function() {

  if (notePlaybackCheckbox.checked) {
    smoothPlaybackCheckbox.checked = false;
  } else {
    smoothPlaybackCheckbox.checked = true;
  }

});

smoothPlaybackCheckbox.addEventListener("change", function() {

  if (smoothPlaybackCheckbox.checked) {
    notePlaybackCheckbox.checked = false;
  } else {
    notePlaybackCheckbox.checked = true;
  }

});

async function playSmooth(lineNumber) {
  const highHoliday = document.getElementById("playbackHighHolidayCheckbox").checked;
ipadTrace("ENTER playSmooth");
  const lineItems = activeFileLines[lineNumber];

  if (!lineItems || lineItems.length === 0) {
    return;
  }

  showHebrewLineForPlayback(lineItems);

  if (!smoothAudioContext) {
    smoothAudioContext = new AudioContext();
  }

  if (smoothSourceNode) {
    smoothSourceNode.stop();
    smoothSourceNode = null;
  }

  const buffers = [];

  for (let i = 0; i < lineItems.length; i++) {

    const playbackName = lineItems[i].playbackName;

    const wavPath =
      tropePlaybackWavPath(playbackName, highHoliday);

    const response = await fetch(
  wavPath + "?v=" + Date.now(),
  { cache: "no-store" }
);

    if (!response.ok) {
      alert("Could not load " + wavPath);
audioPlaybackMode = null;
      return;
    }

    const arrayBuffer = await response.arrayBuffer();

    const audioBuffer =
      await smoothAudioContext.decodeAudioData(arrayBuffer);

    buffers.push(audioBuffer);
  }

  const mergedBuffer =
    mergeAudioBuffers(buffers, smoothAudioContext);

  smoothSourceNode =
    smoothAudioContext.createBufferSource();

  smoothSourceNode.buffer = mergedBuffer;

  smoothSourceNode.connect(
    smoothAudioContext.destination
  );

 smoothSourceNode.onended = function() {
  document.getElementById("hebrewLinePopup").style.display = "none";
  smoothSourceNode = null;
  audioPlaybackMode = null;
};

  smoothSourceNode.start();
}

function mergeAudioBuffers(buffers, audioContext) {

  const numberOfChannels =
    buffers[0].numberOfChannels;

  const sampleRate =
    buffers[0].sampleRate;

  let totalLength = 0;

  buffers.forEach(function(buffer) {
    totalLength += buffer.length;
  });

  const mergedBuffer =
    audioContext.createBuffer(
      numberOfChannels,
      totalLength,
      sampleRate
    );

  let offset = 0;

  buffers.forEach(function(buffer) {

    for (let channel = 0; channel < numberOfChannels; channel++) {

      const outputData =
        mergedBuffer.getChannelData(channel);

      const inputData =
        buffer.getChannelData(channel);

      outputData.set(inputData, offset);
    }

    offset += buffer.length;
  });

  return mergedBuffer;
}
function downloadAudioBufferAsWav(audioBuffer, fileName) {

  const wavBlob =
    audioBufferToWavBlob(audioBuffer);

  const url =
    URL.createObjectURL(wavBlob);

  const link =
    document.createElement("a");

  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
function audioBufferToWavBlob(buffer) {

  const numberOfChannels =
    buffer.numberOfChannels;

  const sampleRate =
    buffer.sampleRate;

  const format = 1;
  const bitDepth = 16;

  let result;

  if (numberOfChannels === 2) {

    result = interleave(
      buffer.getChannelData(0),
      buffer.getChannelData(1)
    );

  } else {

    result = buffer.getChannelData(0);

  }

  const bytesPerSample =
    bitDepth / 8;

  const blockAlign =
    numberOfChannels * bytesPerSample;

  const wavBuffer =
    new ArrayBuffer(
      44 + result.length * bytesPerSample
    );

  const view =
    new DataView(wavBuffer);

  writeString(view, 0, "RIFF");

  view.setUint32(
    4,
    36 + result.length * bytesPerSample,
    true
  );

  writeString(view, 8, "WAVE");

  writeString(view, 12, "fmt ");

  view.setUint32(16, 16, true);

  view.setUint16(20, format, true);

  view.setUint16(22, numberOfChannels, true);

  view.setUint32(24, sampleRate, true);

  view.setUint32(
    28,
    sampleRate * blockAlign,
    true
  );

  view.setUint16(32, blockAlign, true);

  view.setUint16(34, bitDepth, true);

  writeString(view, 36, "data");

  view.setUint32(
    40,
    result.length * bytesPerSample,
    true
  );

  floatTo16BitPCM(view, 44, result);

  return new Blob(
    [view],
    { type: "audio/wav" }
  );
}
function writeString(view, offset, string) {

  for (let i = 0; i < string.length; i++) {

    view.setUint8(
      offset + i,
      string.charCodeAt(i)
    );

  }

}
function floatTo16BitPCM(output, offset, input) {

  for (let i = 0; i < input.length; i++, offset += 2) {

    let s =
      Math.max(-1, Math.min(1, input[i]));

    output.setInt16(
      offset,
      s < 0 ? s * 0x8000 : s * 0x7FFF,
      true
    );

  }

}
function interleave(left, right) {

  const length =
    left.length + right.length;

  const result =
    new Float32Array(length);

  let inputIndex = 0;

  for (let index = 0; index < length;) {

    result[index++] = left[inputIndex];
    result[index++] = right[inputIndex];

    inputIndex++;
  }

  return result;
}
function buildInfoIconSvg() {
  return `
    <svg
      id="activeFileInfoIcon"
      class="active-file-info-icon"
      fill="currentColor"
      width="22"
      height="22"
      viewBox="0 0 16 16"
      xmlns="http://www.w3.org/2000/svg"
      title="Information"
    >
      <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"></path>
      <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0"></path>
    </svg>
  `;
}
async function openActiveFileInfoPopup() {
await loadInfoPopupText(
  "TropeLyricsInfo.json"
);
  document.getElementById("activeFileInfoPopup").style.display = "block";
}
function closeActiveFileInfoPopup() {
  document.getElementById("activeFileInfoPopup").style.display = "none";
}

// Shared attribution catalog; may be reused by Sefaria and other applications.
// Place LyricsSources.json alongside the TropePlayer application HTML.
let lyricsSourcesCatalog = null;
let displayedLyricsCreditLine = null;
const lyricsSourcesReady = fetch("LyricsSources.json", { cache: "no-store" })
  .then(response => {
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
  })
  .then(data => {
    if (!data || !data.sources || typeof data.sources !== "object") {
      throw new Error("Missing sources object");
    }
    lyricsSourcesCatalog = data.sources;
    if (displayedLyricsCreditLine !== null &&
        document.getElementById("hebrewLinePopup")?.style.display === "block") {
      showTropeTrainerCreditLine(displayedLyricsCreditLine);
    }
    console.log("[Lyrics Sources] Loaded LyricsSources.json");
  })
  .catch(err => {
    console.warn("[Lyrics Sources] Catalog unavailable; using existing credit text.", err);
  });

// Match the same local WAV selection priority used by resolveLineAudioUrl().
function getLocalLineAudioFilename(lineNumber) {
  if (parshaRepositorySource !== "local") return null;
  const title = document.getElementById("activeFileViewerTitle");
  if (!title) return null;
  const stem = (title.textContent.trim() + "_line" + lineNumber).toLowerCase();
  const exact = stem + ".wav";
  const matches = Array.from(localLineAudioFiles.keys()).filter(name =>
    name === exact || (name.startsWith(stem + "_") && name.endsWith(".wav"))
  );
  return matches.includes(exact) ? exact : (matches.sort()[0] || null);
}

function getLineAudioSourceId(lineNumber) {
  if (usePocketTorah) return null; // PT uses its own API audio, not the local WAV.
  const fileName = getLocalLineAudioFilename(lineNumber);
  if (!fileName) return null;
  const match = fileName.match(/_line\d+_([^/\\]+)\.wav$/i);
  return match ? match[1].toUpperCase() : null;
}

function showTropeTrainerCreditLine(lineNumber) {
  displayedLyricsCreditLine = lineNumber;
  const popup = document.getElementById("hebrewLinePopup");
  const messageBox = document.getElementById("hebrewLineText");
  messageBox.style.fontSize = "24px";

  const sourceId = getLineAudioSourceId(lineNumber);
  const source = sourceId && lyricsSourcesCatalog && lyricsSourcesCatalog[sourceId];
  if (source) {
    const details = [source.name, source.location].filter(Boolean);
    messageBox.textContent = "Audio playback for line " + lineNumber +
      " — " + details.join(" — ");
    console.log("[Lyrics Audio] Source:", sourceId, details.join(" — "));
  } else if (usePocketTorah) {
    messageBox.textContent = "Audio playback for line " + lineNumber +
      " is from an API connection to PocketTorah.com";
  } else {
    messageBox.textContent = "Audio playback for line " + lineNumber +
      " is derived from a recording of an audio segment originally generated by TropeTrainer.com";
    if (sourceId) console.warn("[Lyrics Audio] Unknown or unloaded source:", sourceId);
  }
  popup.style.display = "block";
  positionLyricsAttribution(lineNumber);
}

function getHoverText(tropeName) {
  const tropeInfo = findTropeInfo(tropeName);

  if (tropeInfo && tropeInfo.hover) {
    return tropeInfo.hover;
  }

  if (comboHoverText[tropeName]) {
    return comboHoverText[tropeName];
  }

  return "";
}

function initializeTropeHoverBoxClickClose() {
  const hoverBox = document.getElementById("tropeHoverBox");

  if (!hoverBox) {
    return;
  }

  hoverBox.style.cursor = "pointer";

  hoverBox.onclick = function(event) {
    event.stopPropagation();
    hoverBox.style.display = "none";
  };
}


// Resolve local line WAV files from the selected outer directory.
// Prefer an unsuffixed recording; otherwise accept a source suffix (_TINR etc.).
async function resolveLineAudioUrl(wavPath, lineNumber) {
  if (parshaRepositorySource !== "local") return wavPath;
  const chosen = getLocalLineAudioFilename(lineNumber);
  const sectionName = document.getElementById("activeFileViewerTitle").textContent.trim();
  const stem = (sectionName + "_line" + lineNumber).toLowerCase();
  if (!chosen) {
    console.warn("[Audio] LOCAL WAV missing:", stem);
    return null;
  }
  const file = await localLineAudioFiles.get(chosen).getFile();
  if (localAudioObjectUrl) URL.revokeObjectURL(localAudioObjectUrl);
  localAudioObjectUrl = URL.createObjectURL(file);
  console.log("[Audio] Source: LOCAL; Loaded:", chosen);
  return localAudioObjectUrl;
}

async function playTropeTrainerLineAudio(wavPath, lineNumber) {
  const resolvedPath = await resolveLineAudioUrl(wavPath, lineNumber);
  if (!resolvedPath) { selectedAudioUnavailable(); return; }
  console.log("Playing TropeTrainer audio:");
  console.log("Line:", lineNumber);
  console.log("WAV path:", wavPath);

  player.pause();

  player.onended = null;
  player.onerror = null;

  player.src = parshaRepositorySource === "local" ? resolvedPath : wavPath + "?v=" + Date.now();
  player.load();

  player.onended = function() {
    clearLyricsPlayingHighlight();

    document.getElementById("hebrewLinePopup").style.display =
      "none";
  audioPlaybackMode = null;
  };

  player.onerror = function() {
    if (parshaRepositorySource === "local") { selectedAudioUnavailable(); return; }
    selectedAudioUnavailable();
    clearLyricsPlayingHighlight();

    console.error(
      "Could not play TropeTrainer line audio:",
      wavPath,
      player.error
    );

    document.getElementById("hebrewLinePopup").style.display =
      "none";
  audioPlaybackMode = null;
  };

  const playPromise = player.play();

  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(function(err) {
      if (parshaRepositorySource === "local") { console.error("Local WAV play failed:", err); selectedAudioUnavailable(); return; }
      selectedAudioUnavailable();
      clearLyricsPlayingHighlight();
audioPlaybackMode = null;
      console.error(
        "player.play() failed:",
        wavPath,
        err
      );

      document.getElementById("hebrewLinePopup").style.display =
        "none";
    });
  }
}
function clearLyricsPlayingHighlight() {
  document
    .querySelectorAll(".lyrics-playing")
    .forEach(function(box) {
      box.classList.remove("lyrics-playing");
    });
}
function ipadTrace(msg) {
  const box = document.getElementById("ipadDebugBox");
  if (box) box.innerHTML += msg + "<br>";
  console.log(msg);
}
document.getElementById("desktopModeBtn").onclick =
  function() {
  startupModeSelected = true;
    isTouchDevice = false;
    touchModeActive = false;
buildTropeTable();
    document.getElementById("startupModeBox").style.display = "none";
 document.getElementById("buildVersionBanner").style.display = "none";
   console.log(
  "Desktop selected:",
  isTouchDevice,
  touchModeActive
);
};

document.getElementById("touchModeBtn").onclick =
  function() {
   startupModeSelected = true;
    isTouchDevice = true;
    touchModeActive = true;
buildTropeTable();
    document.getElementById("startupModeBox").style.display =   "none";
 document.getElementById("buildVersionBanner").style.display = "none";

   console.log(
  "Touch selected:",
  isTouchDevice,
  touchModeActive
);
};
function addTropeToCurrentBuildLine(tropeName) {

  if (lineItems.length === 0) {
    return;
  }

  lineItems[activeBuildLineIndex].tropes.push(tropeName);

  renderBluePanel();
}

async function loadInfoPopupText(jsonFileName) {

  const target =
    document.getElementById("activeFileInfoText");

  if (!target) {
    console.error(
      "activeFileInfoText element not found."
    );
    return;
  }

  try {

    const response = await fetch(
      jsonFileName + "?v=" + Date.now(),
      { cache: "no-store" }
    );

    console.log(
      "Info popup response:",
      response.status,
      response.ok
    );

    if (!response.ok) {

      target.textContent =
        "Information Content will be added here.";

      return;
    }

    const data =
      await response.json();

    console.log(
      "Info popup JSON:",
      data
    );

    target.textContent =
      data.text ||
      "Information Content will be added here.";

  } catch (err) {

    console.error(
      "Info popup load error:",
      err
    );

    target.textContent =
      "Information Content will be added here.";
  }
}

async function openInfoPopupFromJson(jsonFileName) {

  await loadInfoPopupText(jsonFileName);

  const popup =
    document.getElementById("activeFileInfoPopup");

  popup.style.display = "block";
  popup.style.zIndex = "400000";

}

function formatTropeNameForDisplay(tropeName) {
  let colorToUse = comboColor;

  if (cleanNames.some(function(item) {
    return item.name === tropeName;
  })) {

    colorToUse = cleanColor;

  } else if (dirtyNames.some(function(item) {
    return item.name === tropeName;
  })) {

    colorToUse = dirtyColor;
  }

  return '<span style="color:' + colorToUse + ';">' + tropeName + '</span>';
}


document.getElementById("playAllLyricsBtn").onclick = function(event) {
  event.stopPropagation();
  if (
    audioPlaybackMode !== null &&
    audioPlaybackMode !== "playAll"
  ) {
    return;
  }
// Stopping never requires Ctrl, including a Ctrl-started WAV sequence.
  if (playAllEnable) {
    stopPlayAllLyrics();
    return;
  }
  if (event.ctrlKey) {
    playAllLyricsLines(true);
    return;
  }
  if (usePocketTorah) {
    playPocketTorahAll();
    return;
  }
  if ((parshaRepositorySource === "github" || parshaRepositorySource === "alternateGithub") && !onlineHHCatalog) { selectedAudioUnavailable(); return; }
  if (parshaRepositorySource === "local" && !getLocalFullTracks()) { selectedAudioUnavailable(); return; }

  playAllLyricsLines(false);
};

function setPlayAllButtonRunning() {
  const btn = document.getElementById("playAllLyricsBtn");
  if (!btn) return;

  btn.style.background = "pink";
  btn.title = "Stop Play All";
}

function setPlayAllButtonStopped() {
  const btn = document.getElementById("playAllLyricsBtn");
  if (!btn) return;

  btn.style.background = "lightgreen";
  btn.title = "Play All Lyrics";
}

function stopPlayAllLyrics() {
  playAllEnable = false;

  onlinePlaybackGeneration++;
  if (onlineMp3Cancel) onlineMp3Cancel();
  player.pause();
  if (localMp3StopTimer) { clearInterval(localMp3StopTimer); localMp3StopTimer = null; }
  player.currentTime = 0;

  if (playAllResolve) {
    const resolveNow = playAllResolve;
    playAllResolve = null;
    resolveNow();
  }

  clearLyricsPlayingHighlight();
  setPlayAllButtonStopped();

  document.getElementById("hebrewLinePopup").style.display = "none";
  if (parshaRepositorySource === "local" || onlineHHCatalog) audioPlaybackMode = null;
}

async function playAllLyricsLines(forceWav = false) {
  playAllEnable = true;
audioPlaybackMode = "playAll";
  setPlayAllButtonRunning();

  const sectionName =
    document.getElementById("activeFileViewerTitle")
      .textContent
      .trim();

  try {
    for (let lineNumber = 1; lineNumber <= lineCount; lineNumber++) {

      if (!playAllEnable) {
        return;
      }

      const wavPath =
        audioPath +
        encodeURIComponent(sectionName) +
        "/" +
        encodeURIComponent(sectionName + "_line" + lineNumber + ".wav");

      highlightLyricsLineForPlayAll(lineNumber);
      scrollLyricsLineIntoView(lineNumber);
      if (forceWav || (!onlineHHCatalog && parshaRepositorySource !== "local")) showTropeTrainerCreditLine(lineNumber);

      if (forceWav) {
        const wavPlayed = await playTropeTrainerLineAudioAndWait(wavPath, lineNumber);
        if (wavPlayed === false) break;
      } else if (parshaRepositorySource === "local") {
        const tracks = getLocalFullTracks();
        if (tracks) {
          const track = tracks.find(t => Number(t.lineNumber) === lineNumber);
          try {
            localMp3Credit(lineNumber);
            await playLocalMp3Track(track);
          } catch (err) {
            console.error("Local MP3 Play All failed", err);
            localNoAudio(); break;
          }
        } else { localNoAudio(); break; }
      } else if (onlineHHCatalog) {
        if (!onlineHHIsTimed()) {
          onlineHHUnavailable("The " + onlineHHSource + " playback engine is not yet implemented in TropePlayer.");
          break;
        }
        const track = onlineHHTracks()?.find(t => Number(t.lineNumber) === lineNumber);
        if (!track) { onlineHHUnavailable("No " + onlineHHSource + " recording for line " + lineNumber); break; }
        const generation = onlinePlaybackGeneration;
        try {
          localMp3CreditOnline(lineNumber);
          await playLocalMp3Track(track);
          if (generation !== onlinePlaybackGeneration) break;
        } catch (err) {
          if (!playAllEnable || generation !== onlinePlaybackGeneration) break;
          onlineHHUnavailable("Online HH audio failed: " + err.message);
          break;
        }
      } else {
        break; // No WAV Play All in ordinary playback.
      }

      if (!playAllEnable) {
        return;
      }
    }

  } catch (err) {
    if (parshaRepositorySource === "local") {
      console.error("Local Play All error:", err);
      localNoAudio();
    } else {
      throw err;
    }
  } finally {
    playAllEnable = false;
audioPlaybackMode = null;
    playAllResolve = null;
    setPlayAllButtonStopped();
    clearLyricsPlayingHighlight();

    document.getElementById("hebrewLinePopup").style.display = "none";
  }
}

function highlightLyricsLineForPlayAll(lineNumber) {
  clearLyricsPlayingHighlight();

  const lyricsRow =
    document.querySelector(
      '.active-file-lyrics-row[data-line-number="' +
      lineNumber +
      '"]'
    );

  if (!lyricsRow) return;

  const lyricsBox =
    lyricsRow.querySelector(".active-file-lyrics-box");

  if (lyricsBox) {
    lyricsBox.classList.add("lyrics-playing");
  }
}

async function playTropeTrainerLineAudioAndWait(wavPath, lineNumber) {
  const resolvedPath = await resolveLineAudioUrl(wavPath, lineNumber);
  if (!resolvedPath) { selectedAudioUnavailable(); return false; }
  return new Promise(function(resolve) {

    let alreadyResolved = false;

    function finishPlayback() {
      if (alreadyResolved) return;

      alreadyResolved = true;
      playAllResolve = null;

      clearLyricsPlayingHighlight();

      document.getElementById("hebrewLinePopup").style.display =
        "none";

      resolve();
    }

    playAllResolve = finishPlayback;

    player.pause();
    player.onended = null;
    player.onerror = null;

    player.src = parshaRepositorySource === "local" ? resolvedPath : wavPath + "?v=" + Date.now();
    player.load();

    player.onended = finishPlayback;
    player.onerror = function() { if (playAllEnable) selectedAudioUnavailable(); finishPlayback(); };

    const playPromise = player.play();

    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function() {
        if (playAllEnable) selectedAudioUnavailable();
        finishPlayback();
      });
    }
  });
}

function scrollLyricsLineIntoView(lineNumber) {
  const lyricsRow =
    document.querySelector(
      '.active-file-lyrics-row[data-line-number="' +
      lineNumber +
      '"]'
    );

  if (!lyricsRow) return;

  lyricsRow.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

function isYHVH(hebrewText) {
  const consonants =
    String(hebrewText || "").replace(/[\u0591-\u05C7]/g, "");

  return (
    consonants.includes("יהוה") ||
    consonants.includes("יי")
  );
}

function stripYHVHVowelsOnly(hebrew) {

  if (!hebrew) return "";

  const YHVH_PATTERN =
    /י[\u0591-\u05C7]*ה[\u0591-\u05C7]*ו[\u0591-\u05C7]*ה/g;

  return String(hebrew).replace(
    YHVH_PATTERN,
    function(match) {
      return match.replace(
        /[\u05B0-\u05BC\u05C7]/g,
        ""
      );
    }
  );
}