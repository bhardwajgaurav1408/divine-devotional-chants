#!/usr/bin/env python3
"""Builds the individual mantra pages, About and Contact from the content below.

Run from the site folder:   python3 scripts/build_pages.py
Each page holds English and Hindi side by side. CSS shows the language chosen with the
site's language button (class l-en / l-hi), so search engines can read the full text.
To add a mantra: add an entry to MANTRAS, also add it to js/mantras-data.js, then run this.
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

SITE = "https://devotionalchants.in/"
CHANNEL = "https://www.youtube.com/@DivinedevotionalChants"
UPDATED = "2026-12-23"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def esc(s):
    return html.escape(s, quote=True)


def bi(en, hi, tag="span"):
    """Both languages; the CSS shows one."""
    return '<%s class="l-en">%s</%s><%s class="l-hi" lang="hi">%s</%s>' % (tag, en, tag, tag, hi, tag)


# ---------------------------------------------------------------- content
MANTRAS = [
    {
        "id": "hare-krishna",
        "slug": "hare-krishna-mahamantra",
        "en": "Hare Krishna Mahamantra",
        "hi": "हरे कृष्ण महामंत्र",
        "deva": "हरे कृष्ण हरे कृष्ण, कृष्ण कृष्ण हरे हरे ।\nहरे राम हरे राम, राम राम हरे हरे ॥",
        "roman": "Hare Krishna Hare Krishna, Krishna Krishna Hare Hare\nHare Rama Hare Rama, Rama Rama Hare Hare",
        "meaning_en": "A call to the divine through the names Hare, Krishna and Rama. Devotees repeat it as a prayer for devotion and inner peace.",
        "meaning_hi": "हरे, कृष्ण और राम के नामों के सहारे ईश्वर को पुकारने वाला मंत्र। भक्त इसे भक्ति और मन की शांति के लिए दोहराते हैं।",
        "words": [
            ("Hare", "हरे", "A form of address to Hari, a name of the divine. Some traditions also read it as the divine energy.", "हरि को पुकारने का रूप, ईश्वर का एक नाम। कुछ परंपराएँ इसे दिव्य शक्ति के रूप में भी पढ़ती हैं।"),
            ("Krishna", "कृष्ण", "The name of Lord Krishna, often explained as “the all-attractive one”.", "भगवान कृष्ण का नाम, जिसे अक्सर “सबको आकर्षित करने वाले” कहा जाता है।"),
            ("Rama", "राम", "The name of Lord Rama, often explained as “the one who gives joy”.", "भगवान राम का नाम, जिसे अक्सर “आनंद देने वाले” कहा जाता है।"),
        ],
        "about_en": "The Hare Krishna Mahamantra is a chant of sixteen words made from three names: Hare, Krishna and Rama. It is closely linked with the Vaishnava bhakti tradition and is sung in kirtan, often with harmonium and drums, as well as repeated quietly as japa. Because it is so short and rhythmic, it is easy to chant along with a mala or a counter.",
        "about_hi": "हरे कृष्ण महामंत्र सोलह शब्दों का जाप है, जो तीन नामों से बना है: हरे, कृष्ण और राम। यह वैष्णव भक्ति परंपरा से गहराई से जुड़ा है और कीर्तन में हारमोनियम व ढोलक के साथ गाया जाता है, साथ ही शांत भाव से माला पर जपा भी जाता है। छोटा और लयबद्ध होने के कारण इसे माला या काउंटर के साथ जपना आसान है।",
        "video": "w7OmQqeJ6yM",
        "desc": "Hare Krishna Mahamantra in Hindi (Devanagari) with Roman transliteration, simple meaning, word-by-word gloss and how to chant it. Listen and count 108 repetitions.",
    },
    {
        "id": "om-namo-bhagavate",
        "slug": "om-namo-bhagavate-vasudevaya",
        "en": "Om Namo Bhagavate Vasudevaya",
        "hi": "ॐ नमो भगवते वासुदेवाय",
        "deva": "ॐ नमो भगवते वासुदेवाय",
        "roman": "Om Namo Bhagavate Vasudevaya",
        "meaning_en": "I bow to Lord Vasudeva (Krishna), the all-pervading divine. A calming mantra often chanted in the evening or before sleep.",
        "meaning_hi": "मैं सर्वव्यापी भगवान वासुदेव (श्रीकृष्ण) को नमन करता हूँ। यह शांत करने वाला मंत्र है, जिसे अक्सर संध्या या सोने से पहले जपा जाता है।",
        "words": [
            ("Om", "ॐ", "The sacred sound used to begin mantras.", "मंत्रों के आरंभ में बोला जाने वाला पवित्र नाद।"),
            ("Namo", "नमो", "I bow, salutations.", "मैं नमन करता हूँ।"),
            ("Bhagavate", "भगवते", "To the Lord, the one with divine glory.", "भगवान को, दिव्य ऐश्वर्य वाले को।"),
            ("Vasudevaya", "वासुदेवाय", "To Vasudeva, a name of Krishna and of the all-pervading divine.", "वासुदेव को, जो श्रीकृष्ण का और सर्वव्यापी परमात्मा का नाम है।"),
        ],
        "about_en": "Om Namo Bhagavate Vasudevaya has twelve syllables and is often called the twelve-syllable (dvadashakshari) mantra of the Vaishnava tradition. It is a mantra of surrender and salutation to Vasudeva. Many people chant it softly in the evening or before sleep, because its slow, steady rhythm is calming.",
        "about_hi": "ॐ नमो भगवते वासुदेवाय में बारह अक्षर हैं, इसलिए वैष्णव परंपरा में इसे द्वादशाक्षर मंत्र भी कहा जाता है। यह वासुदेव के प्रति समर्पण और नमन का मंत्र है। इसकी धीमी और स्थिर लय शांत करती है, इसलिए कई लोग इसे संध्या में या सोने से पहले धीरे-धीरे जपते हैं।",
        "video": "sHdXIDO-QXg",
        "desc": "Om Namo Bhagavate Vasudevaya mantra in Hindi (Devanagari) with Roman transliteration, simple meaning, word-by-word gloss and how to chant it.",
    },
    {
        "id": "sita-ram",
        "slug": "sita-ram-naam-jaap",
        "en": "Sita Ram Naam Jaap",
        "hi": "सीता राम नाम जाप",
        "deva": "सीता राम, सीता राम,\nसीता राम, सीता राम",
        "roman": "Sita Rama, Sita Rama,\nSita Rama, Sita Rama",
        "meaning_en": "Repeating the names of Sita and Rama. A simple name-chant (naam jaap) that is easy to do at any time of day.",
        "meaning_hi": "सीता और राम के नामों का दोहराव। यह सरल नाम-जाप दिन के किसी भी समय किया जा सकता है।",
        "words": [
            ("Sita", "सीता", "Mother Sita, the consort of Lord Rama, remembered for her devotion and courage.", "माता सीता, भगवान राम की अर्धांगिनी, जो अपनी भक्ति और धैर्य के लिए स्मरण की जाती हैं।"),
            ("Rama", "राम", "Lord Rama, the seventh avatar of Vishnu in the tradition.", "भगवान राम, परंपरा में विष्णु के सातवें अवतार।"),
        ],
        "about_en": "Chanting the names of Sita and Rama is one of the simplest forms of devotion in the Rama bhakti tradition. It needs no special preparation. The names are sung in groups, repeated alone on a mala, or simply remembered through the day. This page is for the plain name-chant; it is not a particular bhajan.",
        "about_hi": "सीता और राम के नामों का जाप राम भक्ति परंपरा की सबसे सरल साधनाओं में से एक है। इसके लिए किसी विशेष तैयारी की ज़रूरत नहीं होती। इन नामों को समूह में गाया जाता है, अकेले माला पर जपा जाता है, या दिनभर मन में स्मरण किया जाता है। यह पन्ना सीधे नाम-जाप के लिए है, किसी विशेष भजन के लिए नहीं।",
        "video": "i4IBvIXzoB4",
        "desc": "Sita Ram naam jaap in Hindi (Devanagari) with Roman transliteration, simple meaning and how to chant it. Listen and count 108 repetitions.",
    },
    {
        "id": "karpuragauram",
        "slug": "karpuragauram-mantra",
        "en": "Karpuragauram (Shiva Shloka)",
        "hi": "कर्पूरगौरं करुणावतारं (शिव श्लोक)",
        "deva": "कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम् ।\nसदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि ॥",
        "roman": "Karpuragauram karunavataram samsarasaram bhujagendraharam\nSada vasantam hridayaravinde bhavam bhavanisahitam namami",
        "meaning_en": "I bow to Shiva, white like camphor, an embodiment of compassion, who wears the king of serpents as a garland and ever dwells in the lotus of the heart together with Bhavani (Parvati).",
        "meaning_hi": "मैं उन शिव को नमन करता हूँ जो कपूर के समान गौर हैं, करुणा के अवतार हैं, जिनके गले में सर्पराज हार की तरह हैं और जो माता भवानी (पार्वती) के साथ सदा हृदय-कमल में वास करते हैं।",
        "words": [
            ("Karpura-gauram", "कर्पूरगौरं", "White like camphor.", "कपूर के समान गौर।"),
            ("Karuna-avataram", "करुणावतारं", "An incarnation of compassion.", "करुणा के अवतार।"),
            ("Samsara-saram", "संसारसारं", "The essence of worldly existence.", "संसार के सार।"),
            ("Bhujagendra-haram", "भुजगेन्द्रहारम्", "Wearing the king of serpents as a garland.", "सर्पराज को हार की तरह धारण करने वाले।"),
            ("Sada vasantam", "सदा वसन्तं", "Who always dwells.", "जो सदा निवास करते हैं।"),
            ("Hridaya-aravinde", "हृदयारविन्दे", "In the lotus of the heart.", "हृदय-कमल में।"),
            ("Bhavam bhavani-sahitam", "भवं भवानीसहितं", "To Bhava (Shiva), together with Bhavani (Parvati).", "भव (शिव) को, भवानी (पार्वती) सहित।"),
            ("Namami", "नमामि", "I bow.", "मैं नमन करता हूँ।"),
        ],
        "about_en": "Karpuragauram is a well-known Sanskrit shloka in praise of Shiva. It is commonly recited at the end of a puja or aarti, and is also said when beginning something auspicious. It is a verse of two lines rather than a short repeating mantra, so people usually recite it once or a few times with attention to the words.",
        "about_hi": "कर्पूरगौरं शिव की स्तुति का प्रसिद्ध संस्कृत श्लोक है। इसे सामान्यतः पूजा या आरती के अंत में बोला जाता है, और किसी शुभ कार्य की शुरुआत में भी पढ़ा जाता है। यह दो पंक्तियों का श्लोक है, छोटा दोहराया जाने वाला मंत्र नहीं, इसलिए लोग इसे शब्दों पर ध्यान देते हुए एक या कुछ बार पढ़ते हैं।",
        "video": "dZZclSCc_eU",
        "desc": "Karpuragauram Karunavataram shloka in Devanagari with Roman transliteration, meaning and word-by-word gloss. A Shiva shloka commonly recited after puja and aarti.",
    },
    {
        "id": "gayatri",
        "slug": "gayatri-mantra",
        "en": "Gayatri Mantra",
        "hi": "गायत्री मंत्र",
        "deva": "ॐ भूर्भुवः स्वः ।\nतत्सवितुर्वरेण्यं ।\nभर्गो देवस्य धीमहि ।\nधियो यो नः प्रचोदयात् ॥",
        "roman": "Om Bhur Bhuvah Svah\nTat Savitur Varenyam\nBhargo Devasya Dhimahi\nDhiyo Yo Nah Prachodayat",
        "meaning_en": "We meditate on the radiant light of the divine Sun. May it inspire and guide our thoughts. A very old mantra from the Rigveda.",
        "meaning_hi": "हम सविता देवता के उस तेजस्वी प्रकाश का ध्यान करते हैं। वह हमारी बुद्धि को प्रेरणा और सही दिशा दे। यह ऋग्वेद का अत्यंत प्राचीन मंत्र है।",
        "words": [
            ("Om", "ॐ", "The sacred sound used to begin mantras.", "मंत्रों के आरंभ में बोला जाने वाला पवित्र नाद।"),
            ("Bhuh, Bhuvah, Svah", "भूः, भुवः, स्वः", "The three worlds: earth, the space between, and the heavens.", "तीन लोक: भूलोक, अंतरिक्ष और स्वर्ग।"),
            ("Tat", "तत्", "That.", "उस।"),
            ("Savituh", "सवितुः", "Of Savitr, the Sun as the giver of life and light.", "सविता का, जीवन और प्रकाश देने वाले सूर्य देव का।"),
            ("Varenyam", "वरेण्यं", "Most worthy of choosing or worship.", "वरण करने योग्य, पूजनीय।"),
            ("Bhargah", "भर्गः", "Radiance, brilliant light.", "तेज, दिव्य प्रकाश।"),
            ("Devasya", "देवस्य", "Of the divine.", "देव का।"),
            ("Dhimahi", "धीमहि", "We meditate on.", "हम ध्यान करते हैं।"),
            ("Dhiyah yah nah prachodayat", "धियो यो नः प्रचोदयात्", "May that (light) inspire and guide our intellect.", "जो (प्रकाश) हमारी बुद्धि को प्रेरित करे।"),
        ],
        "about_en": "The Gayatri Mantra is one of the oldest and best-known mantras. The verse itself comes from the Rigveda and is in the Gayatri metre; the opening “Om Bhur Bhuvah Svah” is added when it is chanted. Traditionally it is learned from a teacher and chanted at sunrise, midday and sunset, though many people chant it at other times too. If you want to follow the traditional method, please learn it from a teacher or elder.",
        "about_hi": "गायत्री मंत्र सबसे प्राचीन और सुप्रसिद्ध मंत्रों में से एक है। यह श्लोक ऋग्वेद से लिया गया है और गायत्री छंद में है; जाप के समय आरंभ में “ॐ भूर्भुवः स्वः” जोड़ा जाता है। परंपरा से इसे गुरु से सीखा जाता है और सूर्योदय, मध्याह्न तथा सूर्यास्त के समय जपा जाता है, हालाँकि कई लोग अन्य समय पर भी जपते हैं। यदि आप पारंपरिक विधि अपनाना चाहते हैं, तो कृपया किसी गुरु या बड़े से सीखिए।",
        "video": "Y8YL-ceT4-Y", "shared": True,
        "desc": "Gayatri Mantra in Hindi (Devanagari) with Roman transliteration, simple meaning, word-by-word gloss and how it is traditionally chanted.",
    },
    {
        "id": "ganesh",
        "slug": "ganesh-beej-mantra",
        "en": "Ganesh Beej Mantra",
        "hi": "गणेश बीज मंत्र",
        "deva": "ॐ गं गणपतये नमः",
        "roman": "Om Gam Ganapataye Namah",
        "meaning_en": "I bow to Ganapati, the remover of obstacles. Traditionally chanted at the start of a new day or task.",
        "meaning_hi": "मैं विघ्नहर्ता गणपति को नमन करता हूँ। परंपरा से इसे नए दिन या नए कार्य की शुरुआत में जपा जाता है।",
        "words": [
            ("Om", "ॐ", "The sacred sound used to begin mantras.", "मंत्रों के आरंभ में बोला जाने वाला पवित्र नाद।"),
            ("Gam", "गं", "The beej (seed) syllable associated with Ganesha.", "गणेश जी से जुड़ा बीज अक्षर।"),
            ("Ganapataye", "गणपतये", "To Ganapati, the lord of the Ganas.", "गणपति को, गणों के स्वामी को।"),
            ("Namah", "नमः", "Salutations, I bow.", "नमन, प्रणाम।"),
        ],
        "about_en": "“Om Gam Ganapataye Namah” is a short mantra to Ganesha, known as Vighnaharta, the remover of obstacles. “Gam” is his beej or seed syllable. In Hindu tradition Ganesha is remembered first, so this mantra is chanted before beginning new work, studies, journeys or any puja. It is short enough to repeat on a mala.",
        "about_hi": "“ॐ गं गणपतये नमः” विघ्नहर्ता गणेश जी का छोटा मंत्र है। “गं” उनका बीज अक्षर है। हिंदू परंपरा में सबसे पहले गणेश जी का स्मरण किया जाता है, इसलिए यह मंत्र नया कार्य, पढ़ाई, यात्रा या किसी भी पूजा से पहले जपा जाता है। यह इतना छोटा है कि माला पर आसानी से दोहराया जा सकता है।",
        "video": "ymyI4-Q4deo", "shared": True,
        "desc": "Om Gam Ganapataye Namah (Ganesh beej mantra) in Hindi with Roman transliteration, meaning, word-by-word gloss and how to chant it. Listen and count 108.",
    },
]

from vrats import VRATS, DATE_NOTE_EN, DATE_NOTE_HI  # noqa: E402
from more_mantras import MORE  # noqa: E402
from more_mantras2 import MORE2  # noqa: E402
MANTRAS += MORE
MANTRAS += MORE2

HOW_EN = [
    "Sit comfortably with your back straight, and take a few slow breaths.",
    "Say or sing the mantra clearly, at a pace that feels natural. Understanding the meaning first helps.",
    "Count your repetitions on a mala of 108 beads, or use the free jaap counter on this site. One full round of 108 is one mala.",
    "There is no single rule that suits everyone, and traditions differ. For a specific method, please learn from your teacher or elders.",
]
HOW_HI = [
    "पीठ सीधी रखकर आराम से बैठिए और कुछ धीमी साँसें लीजिए।",
    "मंत्र को साफ़ और अपनी सहज गति से बोलिए या गाइए। पहले अर्थ समझ लेने से मदद मिलती है।",
    "108 मनकों की माला पर गिनिए, या इस साइट का मुफ़्त जाप काउंटर इस्तेमाल कीजिए। 108 जाप की एक पूरी माला होती है।",
    "हर किसी के लिए एक ही नियम नहीं होता और परंपराएँ अलग-अलग हैं। किसी विशेष विधि के लिए कृपया अपने गुरु या बड़ों से सीखिए।",
]

# ---------------------------------------------------------------- shared page parts
def head(title, desc, path, extra=""):
    url = SITE + path
    return """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>%(t)s</title>
  <meta name="description" content="%(d)s">
  <link rel="canonical" href="%(u)s">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Divine Devotional Chants">
  <meta property="og:title" content="%(t)s">
  <meta property="og:description" content="%(d)s">
  <meta property="og:url" content="%(u)s">
  <link rel="icon" href="img/logo-96.jpg" type="image/jpeg"><link rel="apple-touch-icon" href="img/logo-192.png">
  <link rel="stylesheet" href="css/style.css?v=20261228a">
  <script src="js/i18n.js?v=20261228a"></script>
  <script src="js/common.js?v=20261228a"></script>%(x)s
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "28534f9547704511b624e8828991e6af"}'></script>
  <meta name="google-adsense-account" content="ca-pub-6557393036085106">
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6557393036085106" crossorigin="anonymous"></script>
</head>
<body>
""" % {"t": esc(title), "d": esc(desc), "u": url, "x": extra}


NAV = """
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="index.html"><img class="logo-img" src="img/logo-96.jpg" width="36" height="36" alt=""> Divine Devotional Chants</a>
    <nav>
      <a href="index.html" data-i18n="nav.home">Home</a>
      <a href="jaap.html" data-i18n="nav.jaap">Jaap Counter</a>
      <a href="mantras.html" data-i18n="nav.mantras"%(cur)s>Mantras</a>
      <button class="theme-btn" id="lang-btn" type="button" title="भाषा बदलें">हिन्दी</button>
      <button class="theme-btn" id="theme-btn" type="button">🌙 Night</button>
    </nav>
  </div>
</header>
"""

FOOT = """
<footer class="site-footer">
  <div class="wrap">
    <p>&copy; 2026 Divine Devotional Chants · <a href="about.html" data-i18n="foot.about">About</a> · <a href="festivals.html" data-i18n="foot.fest">Vrat &amp; Festivals</a> · <a href="contact.html" data-i18n="foot.contact">Contact</a> · <a href="privacy.html" data-i18n="foot.privacy">Privacy</a> · <a href="%(ch)s" target="_blank" rel="noopener" data-i18n="foot.yt">YouTube channel</a></p>
    <p data-i18n="foot.note">Shared in the spirit of faith and tradition. Not medical or professional advice.</p>
  </div>
</footer>
%(scripts)s
</body>
</html>
"""


def foot(scripts=""):
    return FOOT % {"ch": CHANNEL, "scripts": scripts}


def thumb(vid, title):
    return (
        '<div class="video"><button class="thumb" type="button" data-id="%s" aria-label="Play: %s">'
        '<img src="https://i.ytimg.com/vi/%s/hqdefault.jpg" alt="" loading="lazy">'
        '<span class="play" aria-hidden="true">▶</span></button></div>' % (vid, esc(title), vid)
    )


# ---------------------------------------------------------------- mantra pages
def mantra_page(m):
    m.setdefault("shared", False)
    title = "%s Lyrics & Meaning | Devotional Chants" % m["en"]
    if len(title) > 65:  # long shloka names: keep the name first, drop the extra words
        title = "%s | Devotional Chants" % m["en"]
    path = m["slug"] + ".html"
    out = head(title, m["desc"], path)
    out += NAV % {"cur": ' aria-current="page"'}
    out += '\n<main>\n  <div class="wrap">\n'
    out += '    <p class="crumbs"><a href="index.html" data-i18n="nav.home">Home</a> › <a href="mantras.html" data-i18n="nav.mantras">Mantras</a> › %s</p>\n' % bi(esc(m["en"]), esc(m["hi"]))
    out += '    <h1 class="page-h1">%s</h1>\n' % bi(esc(m["en"]), esc(m["hi"]))
    out += '    <article class="card mantra">\n'
    out += '      <p class="deva" lang="hi">%s</p>\n      <p class="roman">%s</p>\n' % (esc(m["deva"]), esc(m["roman"]))
    out += '      <h2 class="sec">%s</h2>\n' % bi("Meaning", "अर्थ")
    out += '      %s\n      %s\n' % (
        '<p class="l-en">%s</p>' % esc(m["meaning_en"]),
        '<p class="l-hi" lang="hi">%s</p>' % esc(m["meaning_hi"]))
    out += '      <p class="actions"><a class="btn btn-gold" href="jaap.html?m=%s">%s</a></p>\n' % (
        m["id"], bi("📿 Chant with the counter", "📿 काउंटर के साथ जपें"))
    out += "    </article>\n"

    out += '    <section class="card mantra">\n      <h2 class="sec">%s</h2>\n' % bi("Word by word", "शब्द-शब्द का अर्थ")
    out += '      <div class="words">\n'
    for roman, deva, en, hi in m["words"]:
        out += '        <div class="wrow"><div class="wword"><b lang="hi">%s</b><span>%s</span></div><div class="wmean">%s</div></div>\n' % (
            esc(deva), esc(roman), bi(esc(en), esc(hi)))
    out += "      </div>\n    </section>\n"

    out += '    <section class="card mantra">\n      <h2 class="sec">%s</h2>\n' % bi("About this mantra", "इस मंत्र के बारे में")
    out += '      <p class="l-en">%s</p>\n      <p class="l-hi" lang="hi">%s</p>\n    </section>\n' % (esc(m["about_en"]), esc(m["about_hi"]))

    out += '    <section class="card mantra">\n      <h2 class="sec">%s</h2>\n' % bi("How to chant", "कैसे जपें")
    out += '      <ol class="l-en">%s</ol>\n' % "".join("<li>%s</li>" % esc(s) for s in HOW_EN)
    out += '      <ol class="l-hi" lang="hi">%s</ol>\n    </section>\n' % "".join("<li>%s</li>" % esc(s) for s in HOW_HI)

    out += '    <section class="card mantra">\n      <h2 class="sec">%s</h2>\n' % bi("Listen", "सुनिए")
    if m["video"]:
        out += "      " + thumb(m["video"], m["en"]) + "\n"
        if m.get("shared"):
            out += '      <p class="l-en">This video includes this mantra along with others.</p>\n      <p class="l-hi" lang="hi">इस वीडियो में यह मंत्र अन्य मंत्रों के साथ शामिल है।</p>\n'
        out += '      <p class="actions"><a class="btn btn-red" href="https://www.youtube.com/watch?v=%s" target="_blank" rel="noopener">%s</a></p>\n' % (
            m["video"], bi("Watch on YouTube ↗", "यूट्यूब पर देखें ↗"))
    else:
        out += '      <p class="l-en">We have not published a video of this mantra yet. Visit our <a href="%s" target="_blank" rel="noopener">YouTube channel</a> for more chants and kirtan.</p>\n' % CHANNEL
        out += '      <p class="l-hi" lang="hi">इस मंत्र का वीडियो अभी नहीं आया है। और जाप व कीर्तन के लिए हमारा <a href="%s" target="_blank" rel="noopener">यूट्यूब चैनल</a> देखिए।</p>\n' % CHANNEL
    out += "    </section>\n"

    out += '    <section>\n      <h2 class="sec center">%s</h2>\n      <div class="chips others">\n' % bi("More mantras", "और मंत्र")
    i = MANTRAS.index(m)
    nearby = [MANTRAS[(i + k) % len(MANTRAS)] for k in range(1, 7)]
    for o in nearby:
        if o["id"] != m["id"]:
            out += '        <a class="chip" href="%s.html">%s</a>\n' % (o["slug"], bi(esc(o["en"]), esc(o["hi"])))
    out += '        <a class="chip" href="mantras.html">%s</a>\n' % bi("All mantras →", "सभी मंत्र →")
    out += "      </div>\n    </section>\n"
    out += '    <p class="note"><span class="l-en">The meanings here are short and simple, written in our own words. For deeper understanding or the correct way to chant, please learn from a teacher or elder.</span><span class="l-hi" lang="hi">यहाँ दिए अर्थ संक्षिप्त और सरल हैं, और हमारे अपने शब्दों में लिखे गए हैं। गहरी समझ या सही उच्चारण के लिए कृपया किसी गुरु या बड़े से सीखिए।</span></p>\n'
    out += "  </div>\n</main>\n"
    out += foot('\n<script src="js/player.js?v=20261228a"></script>')
    return path, out


# ---------------------------------------------------------------- about / contact
ABOUT = [
    ("What this site is", "यह साइट क्या है",
     "Divine Devotional Chants is a Hindi devotional YouTube channel that shares mantras, bhajans and kirtan. This website is its companion. It has a daily mantra and Panchang, a simple jaap counter, and a page for each mantra with the text, a meaning and how it is chanted.",
     "Divine Devotional Chants एक हिंदी भक्ति यूट्यूब चैनल है जो मंत्र, भजन और कीर्तन साझा करता है। यह वेबसाइट उसकी साथी है। इसमें रोज़ का मंत्र और पंचांग, सरल जाप काउंटर, और हर मंत्र का अलग पन्ना है जिसमें पाठ, अर्थ और जाप की विधि दी गई है।"),
    ("How we write", "हम कैसे लिखते हैं",
     "The mantras and shlokas here are traditional texts that are centuries old. The meanings, word glosses and explanations are written in our own words, kept short and simple. We try to be accurate, but we are not scholars, and mistakes are possible. If you find one, please tell us and we will correct it.",
     "यहाँ के मंत्र और श्लोक सदियों पुराने पारंपरिक पाठ हैं। अर्थ, शब्दार्थ और व्याख्याएँ हमारे अपने शब्दों में लिखी गई हैं, छोटी और सरल रखी गई हैं। हम सही लिखने की कोशिश करते हैं, पर हम विद्वान नहीं हैं और गलती संभव है। कोई गलती दिखे तो कृपया बताइए, हम सुधार देंगे।"),
    ("What this site is not", "यह साइट क्या नहीं है",
     "It is not a substitute for a teacher. We do not make promises about results, and nothing here is medical, financial or other professional advice. Practices differ between traditions, so please follow the guidance of your own teacher and family.",
     "यह किसी गुरु का विकल्प नहीं है। हम किसी परिणाम का वादा नहीं करते, और यहाँ की कोई बात चिकित्सा, वित्त या किसी अन्य पेशेवर सलाह नहीं है। परंपराओं में विधियाँ अलग होती हैं, इसलिए कृपया अपने गुरु और परिवार के मार्गदर्शन का पालन कीजिए।"),
    ("About the daily Panchang", "दैनिक पंचांग के बारे में",
     "The Panchang is calculated on your device from the positions of the Sun and the Moon, for New Delhi at sunrise. We compared it with a published Panchang and it agreed within a few minutes, but small differences are possible. For pujas and muhurat, please confirm with your pandit.",
     "पंचांग आपके डिवाइस पर सूर्य और चंद्रमा की स्थिति से, नई दिल्ली के लिए सूर्योदय के समय गणना करके बनाया जाता है। हमने इसे एक प्रकाशित पंचांग से मिलाया और यह कुछ मिनट के भीतर मेल खाया, फिर भी थोड़ा अंतर संभव है। पूजा और मुहूर्त के लिए कृपया अपने पंडित जी से पुष्टि कर लीजिए।"),
    ("Free to use", "मुफ़्त उपयोग",
     "This website is free to use. In future we may add advertisements or affiliate links to help cover the cost of running it. If we do, we will say so clearly on the page.",
     "यह वेबसाइट मुफ़्त है। भविष्य में इसे चलाने का खर्च निकालने के लिए हम विज्ञापन या एफ़िलिएट लिंक जोड़ सकते हैं। ऐसा हुआ तो हम पन्ने पर साफ़ बता देंगे।"),
]

CONTACT = [
    ("Write to us", "हमें लिखिए",
     "You can email us at <a href=\"mailto:contact@devotionalchants.in\">contact@devotionalchants.in</a> or comment on our <a href=\"%s\" target=\"_blank\" rel=\"noopener\">YouTube channel</a>. We read everything, though as a small channel we may take a few days to reply." % CHANNEL,
     "आप हमें <a href=\"mailto:contact@devotionalchants.in\">contact@devotionalchants.in</a> पर ईमेल कर सकते हैं या हमारे <a href=\"%s\" target=\"_blank\" rel=\"noopener\">यूट्यूब चैनल</a> पर कमेंट कर सकते हैं। हम सब कुछ पढ़ते हैं, पर छोटा चैनल होने के कारण जवाब देने में कुछ दिन लग सकते हैं।" % CHANNEL),
    ("Found a mistake?", "कोई गलती मिली?",
     "If you notice a wrong word, spelling or meaning in any mantra page, please comment on the matching video or on the channel and name the page. We will check it and correct it.",
     "किसी मंत्र के पन्ने पर कोई गलत शब्द, वर्तनी या अर्थ दिखे तो कृपया संबंधित वीडियो या चैनल पर कमेंट करके पन्ने का नाम बताइए। हम जाँचकर सुधार देंगे।"),
    ("Remove my email", "मेरा ईमेल हटाइए",
     "If you signed up for updates and want your email address removed, email <a href=\"mailto:contact@devotionalchants.in\">contact@devotionalchants.in</a> or comment on the channel, and we will delete it promptly. See our <a href=\"privacy.html\">privacy page</a> for details.",
     "यदि आपने अपडेट के लिए साइन-अप किया था और ईमेल हटवाना चाहते हैं, तो <a href=\"mailto:contact@devotionalchants.in\">contact@devotionalchants.in</a> पर ईमेल कीजिए या चैनल पर कमेंट कीजिए, हम उसे तुरंत हटा देंगे। विवरण के लिए हमारा <a href=\"privacy.html\">गोपनीयता पन्ना</a> देखिए।"),
    ("Suggest a mantra", "मंत्र सुझाइए",
     "Would you like a particular mantra, stotra or bhajan on the channel or this site? Tell us in the comments. We add traditional texts and our own original work only.",
     "क्या आप चाहते हैं कि चैनल या इस साइट पर कोई विशेष मंत्र, स्तोत्र या भजन आए? कमेंट में बताइए। हम केवल पारंपरिक पाठ और अपनी मौलिक रचनाएँ जोड़ते हैं।"),
]


def text_page(path, title_en, title_hi, desc, sections):
    out = head(title_en + " | Divine Devotional Chants", desc, path)
    out += NAV % {"cur": ""}
    out += '\n<main>\n  <div class="wrap">\n    <h1 class="page-h1">%s</h1>\n    <article class="card prose">\n' % bi(esc(title_en), esc(title_hi))
    for h_en, h_hi, p_en, p_hi in sections:
        out += "      <h3>%s</h3>\n      <p class=\"l-en\">%s</p>\n      <p class=\"l-hi\" lang=\"hi\">%s</p>\n\n" % (bi(esc(h_en), esc(h_hi)), p_en, p_hi)
    out += "    </article>\n  </div>\n</main>\n"
    out += foot()
    return path, out


# ---------------------------------------------------------------- vrat and festival pages
def vrat_scripts():
    return '\n<script src="js/panchang.js?v=20261228a"></script>\n<script src="js/vrats-data.js?v=20261228a"></script>\n<script src="js/vrat.js?v=20261228a"></script>'


def vrat_page(v):
    path = v["slug"] + ".html"
    title = "%s: Date & Puja Vidhi | Devotional Chants" % v["en"]
    out = head(title, v["desc_en"], path)
    out += NAV % {"cur": ""}
    out += '\n<main>\n  <div class="wrap">\n'
    out += '    <p class="crumbs"><a href="index.html" data-i18n="nav.home">Home</a> › <a href="festivals.html" data-i18n="foot.fest">Vrat &amp; Festivals</a> › %s</p>\n' % bi(esc(v["en"]), esc(v["hi"]))
    out += '    <h1 class="page-h1">%s</h1>\n' % bi(esc(v["en"]), esc(v["hi"]))
    out += '    <article class="card mantra">\n'
    out += '      <p class="l-en">%s</p>\n      <p class="l-hi" lang="hi">%s</p>\n' % (esc(v["intro_en"]), esc(v["intro_hi"]))
    out += '      <h2 class="sec">%s</h2>\n' % bi("Upcoming dates", "आने वाली तिथियाँ")
    out += '      <div class="vrat-dates" data-vrat="%s" data-count="6"></div>\n' % v["slug"]
    out += '      <p class="note"><span class="l-en">%s</span><span class="l-hi" lang="hi">%s</span></p>\n' % (esc(DATE_NOTE_EN), esc(DATE_NOTE_HI))
    out += '    </article>\n'
    out += '    <section class="card mantra">\n      <h2 class="sec">%s</h2>\n' % bi("How it is observed", "कैसे मनाया जाता है")
    out += '      <ul class="l-en">%s</ul>\n' % "".join("<li>%s</li>" % esc(x) for x in v["obs_en"])
    out += '      <ul class="l-hi" lang="hi">%s</ul>\n' % "".join("<li>%s</li>" % esc(x) for x in v["obs_hi"])
    if v.get("note_en"):
        out += '      <p class="note"><span class="l-en">%s</span><span class="l-hi" lang="hi">%s</span></p>\n' % (esc(v["note_en"]), esc(v["note_hi"]))
    out += '    </section>\n'
    byslug = {m["slug"]: m for m in MANTRAS}
    out += '    <section class="card mantra">\n      <h2 class="sec">%s</h2>\n      <div class="chips">\n' % bi("Mantras to chant", "जपने के मंत्र")
    for sl in v["mantras"]:
        m = byslug[sl]
        out += '        <a class="chip" href="%s.html">%s</a>\n' % (sl, bi(esc(m["en"]), esc(m["hi"])))
    out += '      </div>\n      <p class="actions"><a class="btn btn-gold" href="jaap.html">%s</a></p>\n    </section>\n' % bi("📿 Open the jaap counter", "📿 जाप काउंटर खोलिए")
    out += '    <section>\n      <h2 class="sec center">%s</h2>\n      <div class="chips others">\n' % bi("More vrats and festivals", "और व्रत व त्योहार")
    for o in VRATS:
        if o["slug"] != v["slug"]:
            out += '        <a class="chip" href="%s.html">%s</a>\n' % (o["slug"], bi(esc(o["en"]), esc(o["hi"])))
    out += '        <a class="chip" href="festivals.html">%s</a>\n      </div>\n    </section>\n' % bi("Full calendar →", "पूरा कैलेंडर →")
    out += '    <p class="note"><span class="l-en">Traditions differ by family and region. This page is a simple guide, not a substitute for advice from your family priest or elders.</span><span class="l-hi" lang="hi">परंपराएँ परिवार और क्षेत्र के अनुसार भिन्न होती हैं। यह पन्ना एक सरल मार्गदर्शिका है, आपके पारिवारिक पंडित या बड़ों की सलाह का विकल्प नहीं।</span></p>\n'
    out += "  </div>\n</main>\n"
    out += foot(vrat_scripts() + '\n<script src="js/player.js?v=20261228a"></script>')
    return path, out


def festivals_page():
    path = "festivals.html"
    out = head("Vrat and Festival Calendar | Devotional Chants",
               "Upcoming Hindu vrat and festival dates: Ekadashi, Purnima, Amavasya, Pradosh, Sankashti, Navratri, Diwali, Holi and more, with simple puja guides and mantras.", path)
    out += NAV % {"cur": ""}
    out += '\n<main>\n  <div class="wrap">\n'
    out += '    <p class="crumbs"><a href="index.html" data-i18n="nav.home">Home</a> › %s</p>\n' % bi("Vrat &amp; Festivals", "व्रत और त्योहार")
    out += '    <h1 class="page-h1">%s</h1>\n' % bi("Vrat and Festival Calendar", "व्रत और त्योहार कैलेंडर")
    out += '    <article class="card">\n      <h2 class="sec">%s</h2>\n' % bi("Coming up", "आगे आने वाले")
    out += '      <div class="vrat-dates" id="vrat-hub-list" data-count="14" data-all="1"></div>\n'
    out += '      <p class="note"><span class="l-en">%s</span><span class="l-hi" lang="hi">%s</span></p>\n    </article>\n' % (esc(DATE_NOTE_EN), esc(DATE_NOTE_HI))
    for kind, h_en, h_hi in (("vrat", "Monthly vrats", "मासिक व्रत"), ("festival", "Festivals", "त्योहार")):
        out += '    <section class="card">\n      <h2 class="sec">%s</h2>\n      <div class="chips">\n' % bi(h_en, h_hi)
        for v in VRATS:
            if v["kind"] == kind:
                out += '        <a class="chip" href="%s.html">%s</a>\n' % (v["slug"], bi(esc(v["en"]), esc(v["hi"])))
        out += '      </div>\n    </section>\n'
    out += "  </div>\n</main>\n"
    out += foot(vrat_scripts())
    return path, out


def mantras_list_html():
    """Static copy of the Mantras list, so the links are in the HTML before any script runs.
    js/mantras.js redraws the same list (in the visitor's language) once the page loads."""
    out = []
    for m in MANTRAS:
        listen = ('<a href="https://www.youtube.com/watch?v=%s" target="_blank" rel="noopener">&#9654; Listen on YouTube</a>'
                  % esc(m["video"])) if m.get("video") else ""
        page = m["slug"]
        out.append(
            '<article class="card mantra" id="%s">' % esc(m["id"]) +
            '<h3><a class="mantra-link" href="%s.html">%s</a></h3>' % (page, esc(m["en"])) +
            '<p class="deva" lang="hi">%s</p>' % esc(m["deva"]) +
            '<p class="roman">%s</p>' % esc(m["roman"]) +
            '<p class="meaning"><strong>Meaning:</strong> %s</p>' % esc(m["meaning_en"]) +
            '<p class="actions"><a href="jaap.html?m=%s">&#128255; Chant with counter</a> %s <a href="%s.html">Full page &rarr;</a></p>'
            % (esc(m["id"]), listen, page) +
            "</article>")
    return "\n".join(out)


def write_mantras_list():
    path = os.path.join(ROOT, "mantras.html")
    with open(path, encoding="utf-8") as f:
        s = f.read()
    new, n = re.subn(r'<div id="mantra-list">.*?</div>',
                     lambda _: '<div id="mantra-list">' + mantras_list_html() + "</div>", s, count=1, flags=re.S)
    if n != 1:
        raise SystemExit("mantras.html: <div id=\"mantra-list\"> not found")
    with open(path, "w", encoding="utf-8") as f:
        f.write(new)


def main():
    pages = [mantra_page(m) for m in MANTRAS]
    pages.append(text_page("about.html", "About", "हमारे बारे में",
                           "About Divine Devotional Chants: a Hindi devotional channel and its companion website with mantras, a jaap counter and a daily Panchang.", ABOUT))
    pages.append(text_page("contact.html", "Contact", "संपर्क",
                           "How to contact Divine Devotional Chants, report a mistake, or ask to remove your email address.", CONTACT))
    pages += [vrat_page(v) for v in VRATS]
    pages.append(festivals_page())
    for path, content in pages:
        with open(os.path.join(ROOT, path), "w", encoding="utf-8") as f:
            f.write(content)
    print("wrote", len(pages), "pages")

    # js/mantras-data.js (used by the Mantras list and the jaap counter)
    rows = []
    for m in MANTRAS:
        rows.append({"id": m["id"], "name": m["en"], "hindi": m["hi"], "deva": m["deva"], "roman": m["roman"],
                     "meaning": m["meaning_en"], "meaning_hi": m["meaning_hi"], "video": m["video"], "page": m["slug"]})
    with open(os.path.join(ROOT, "js", "mantras-data.js"), "w", encoding="utf-8") as f:
        f.write("// Generated by scripts/build_pages.py. Edit the script, not this file.\n"
                "// Only traditional mantras or original lyrics belong here. Meanings are short summaries.\n"
                "window.MANTRAS = " + json.dumps(rows, ensure_ascii=False, indent=2) + ";\n")

    vdata = [{"slug": v["slug"], "en": v["en"], "hi": v["hi"], "kind": v["kind"], "rules": v["rules"]} for v in VRATS]
    write_mantras_list()

    with open(os.path.join(ROOT, "js", "vrats-data.js"), "w", encoding="utf-8") as f:
        f.write("// Generated by scripts/build_pages.py from scripts/vrats.py. Edit those, not this file.\n"
                "window.VRATS = " + json.dumps(vdata, ensure_ascii=False, indent=1) + ";\n")

    # sitemap
    urls = ["", "jaap.html", "mantras.html", "festivals.html", "mythbusters.html"] + [m["slug"] + ".html" for m in MANTRAS] + [v["slug"] + ".html" for v in VRATS] + ["about.html", "contact.html", "privacy.html"]
    prio = {"": "1.0", "jaap.html": "0.8", "mantras.html": "0.8", "festivals.html": "0.8", "mythbusters.html": "0.6", "privacy.html": "0.2", "about.html": "0.4", "contact.html": "0.4"}
    freq = {"": "daily", "privacy.html": "yearly"}
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        xml += ["  <url>", "    <loc>%s%s</loc>" % (SITE, u), "    <lastmod>%s</lastmod>" % UPDATED,
                "    <changefreq>%s</changefreq>" % freq.get(u, "monthly"), "    <priority>%s</priority>" % prio.get(u, "0.7"), "  </url>"]
    xml.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(xml) + "\n")
    print("sitemap:", len(urls), "urls")


if __name__ == "__main__":
    main()
