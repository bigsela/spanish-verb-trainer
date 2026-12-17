"""Generate data/verbs.json from the verbecc conjugation library.

Dev-only. Usage (from the repo root, in any venv with `pip install verbecc`):
    python -I tools/build_verbs.py > data/verbs.json
"""
import json
import logging
import sys

logging.disable(logging.CRITICAL)
from verbecc import CompleteConjugator  # noqa: E402

# (infinitive, english, group) in rough frequency order: published frequency
# lists, leaning toward everyday verbs. group = how the verb behaves in the
# present tense: regular, irregular (the big ones), stem (stem-change / yo-go / -zco).
VERBS = [
    ("ser", "to be (identity, traits)", "irregular"),
    ("estar", "to be (state, location)", "irregular"),
    ("tener", "to have", "irregular"),
    ("hacer", "to do, to make", "irregular"),
    ("poder", "to be able to, can", "stem"),
    ("decir", "to say, to tell", "irregular"),
    ("ir", "to go", "irregular"),
    ("ver", "to see", "irregular"),
    ("dar", "to give", "irregular"),
    ("saber", "to know (facts)", "irregular"),
    ("querer", "to want, to love", "stem"),
    ("llegar", "to arrive", "regular"),
    ("pasar", "to pass, to happen, to spend", "regular"),
    ("deber", "to owe, must", "regular"),
    ("poner", "to put", "stem"),
    ("parecer", "to seem", "stem"),
    ("quedar", "to stay, to remain", "regular"),
    ("creer", "to believe", "regular"),
    ("hablar", "to speak", "regular"),
    ("llevar", "to carry, to take, to wear", "regular"),
    ("dejar", "to leave, to let", "regular"),
    ("seguir", "to follow, to continue", "stem"),
    ("encontrar", "to find", "stem"),
    ("llamar", "to call", "regular"),
    ("venir", "to come", "irregular"),
    ("pensar", "to think", "stem"),
    ("salir", "to go out, to leave", "stem"),
    ("volver", "to return", "stem"),
    ("tomar", "to take, to drink", "regular"),
    ("conocer", "to know (people, places)", "stem"),
    ("vivir", "to live", "regular"),
    ("sentir", "to feel", "stem"),
    ("tratar", "to try, to treat", "regular"),
    ("mirar", "to look at, to watch", "regular"),
    ("contar", "to count, to tell", "stem"),
    ("empezar", "to begin", "stem"),
    ("esperar", "to wait, to hope", "regular"),
    ("buscar", "to look for", "regular"),
    ("entrar", "to enter", "regular"),
    ("trabajar", "to work", "regular"),
    ("escribir", "to write", "regular"),
    ("perder", "to lose", "stem"),
    ("entender", "to understand", "stem"),
    ("pedir", "to ask for, to order", "stem"),
    ("recibir", "to receive", "regular"),
    ("recordar", "to remember", "stem"),
    ("terminar", "to finish", "regular"),
    ("necesitar", "to need", "regular"),
    ("conseguir", "to get, to achieve", "stem"),
    ("servir", "to serve", "stem"),
    ("sacar", "to take out", "regular"),
    ("mantener", "to keep, to maintain", "stem"),
    ("leer", "to read", "regular"),
    ("caer", "to fall", "stem"),
    ("cambiar", "to change", "regular"),
    ("abrir", "to open", "regular"),
    ("oír", "to hear", "irregular"),
    ("comer", "to eat", "regular"),
    ("dormir", "to sleep", "stem"),
    ("jugar", "to play (games, sports)", "stem"),
    ("pagar", "to pay", "regular"),
    ("ayudar", "to help", "regular"),
    ("aprender", "to learn", "regular"),
    ("traer", "to bring", "stem"),
    ("comprar", "to buy", "regular"),
    ("preguntar", "to ask (a question)", "regular"),
    ("escuchar", "to listen", "regular"),
    ("usar", "to use", "regular"),
    ("estudiar", "to study", "regular"),
    ("viajar", "to travel", "regular"),
    ("morir", "to die", "stem"),
    ("beber", "to drink", "regular"),
    ("manejar", "to drive (LatAm)", "regular"),
    ("cocinar", "to cook", "regular"),
]

PERSONS = ["yo", "tú", "él/ella/usted", "nosotros", "ellos/ellas/ustedes"]
PICK = ["yo", "tú", "él", "nosotros", "ellos"]
IMP_PICK = ["tú", "usted", "ustedes"]
ALL = [0, 1, 2, 3, 4]

TENSES = {
    "presente": dict(name="Presente", english="Present", persons=ALL,
                     when="Now, habits and general truths.", signals=["hoy", "siempre", "todos los días"]),
    "preterito": dict(name="Pretérito", english="Simple past", persons=ALL,
                      when="Completed actions at a specific moment in the past.", signals=["ayer", "la semana pasada", "en 2020"]),
    "imperfecto": dict(name="Imperfecto", english="Imperfect (used to / was -ing)", persons=ALL,
                       when="Past habits, descriptions and background.", signals=["antes", "siempre", "cuando era niño"]),
    "progresivo": dict(name="Progresivo", english="Present progressive (estar + -ndo)", persons=ALL,
                       when="Happening right now. Answer with estar + -ndo: estoy comiendo.", signals=["ahora", "en este momento"]),
    "futuro": dict(name="Futuro", english="Future", persons=ALL,
                   when="What will happen; also guesses about now.", signals=["mañana", "el próximo año"]),
    "condicional": dict(name="Condicional", english="Conditional (would)", persons=ALL,
                        when="Would: polite requests and hypotheticals.", signals=["si pudiera…", "me gustaría"]),
    "perfecto": dict(name="Pretérito perfecto", english="Present perfect (have done)", persons=ALL,
                     when="Past actions connected to the present.", signals=["ya", "todavía no", "alguna vez"]),
    "imperativo": dict(name="Imperativo", english="Commands", persons=[1, 2, 4],
                       when="Telling someone to do something.", signals=["¡…!", "por favor"]),
    "subjuntivo": dict(name="Subjuntivo", english="Present subjunctive", persons=ALL,
                       when="Wishes, doubts, emotions: quiero que…, ojalá…", signals=["que", "ojalá", "es importante que"]),
}

SOURCE = {
    "presente": ("indicativo", "presente"),
    "preterito": ("indicativo", "pretérito-perfecto-simple"),
    "imperfecto": ("indicativo", "pretérito-imperfecto"),
    "futuro": ("indicativo", "futuro"),
    "condicional": ("condicional", "presente"),
    "perfecto": ("indicativo", "pretérito-perfecto-compuesto"),
    "subjuntivo": ("subjuntivo", "presente"),
}

NOTES = {
    ("ser", "preterito"): "ser and ir share the same pretérito: fui, fuiste, fue…",
    ("ir", "preterito"): "ir and ser share the same pretérito: fui, fuiste, fue…",
    ("ir", "imperfecto"): "Only 3 verbs are irregular in the imperfecto: ir (iba), ser (era), ver (veía).",
    ("ser", "imperfecto"): "Only 3 verbs are irregular in the imperfecto: ir (iba), ser (era), ver (veía).",
    ("ver", "imperfecto"): "Only 3 verbs are irregular in the imperfecto: ir (iba), ser (era), ver (veía).",
    ("pedir", "preterito"): "-ir stem-changers change e→i only in the 3rd person: pidió, pidieron.",
    ("dormir", "preterito"): "dormir and morir change o→u in the 3rd person: durmió, durmieron.",
    ("morir", "preterito"): "dormir and morir change o→u in the 3rd person: murió, murieron.",
    ("dar", "preterito"): "dar uses -er/-ir endings in the pretérito: di, diste, dio.",
}

# Regular verbs the library crashes on: built from a model verb by swapping the stem.
MODEL = {"pasar": "hablar"}

# Corrections applied after generation: {(verb, tense): [forms]}. Keep empty unless
# the manual review finds a wrong form.
OVERRIDES = {("mantener", "imperativo"): ["mantén", "mantenga", "mantengan"]}

# Stative verbs whose progressive is unnatural ("estoy estando"): no progresivo cards.
NO_PROGRESSIVE = {"estar", "poder", "saber", "querer", "parecer", "deber"}


def strip(form: str) -> str:
    words = form.split()
    while words and words[0] in {"que", "yo", "tú", "él", "ella", "usted", "nosotros", "ellos", "ellas", "ustedes"}:
        words = words[1:]
    return " ".join(words)


def pick(entries: list, pronouns: list) -> list:
    by_pr = {e["pr"]: e["c"][0] for e in entries}
    return [strip(by_pr[p]) for p in pronouns]


def from_model(forms: dict, model: str, inf: str) -> dict:
    old, new = model[:-2], inf[:-2]
    return {t: [" ".join(new + w[len(old):] if w.startswith(old) else w for w in f.split()) for f in fs]
            for t, fs in forms.items()}


def conjugate(conj: CompleteConjugator, inf: str, estar_presente: list) -> dict:
    if inf in MODEL:
        return from_model(conjugate(conj, MODEL[inf], estar_presente), MODEL[inf], inf)
    moods = json.loads(str(conj.conjugate(inf)._moods_conjugation))
    forms = {}
    for tense in TENSES:
        if tense == "progresivo" and inf in NO_PROGRESSIVE:
            continue
        if tense == "progresivo":
            gerund = moods["gerundio"]["gerundio"][0]["c"][0]
            forms[tense] = [f"{e} {gerund}" for e in estar_presente]
        elif tense == "imperativo":
            forms[tense] = pick(moods["imperativo"]["afirmativo"], IMP_PICK)
        else:
            mood, t = SOURCE[tense]
            forms[tense] = pick(moods[mood][t], PICK)
        forms[tense] = OVERRIDES.get((inf, tense), forms[tense])
    return forms


def main() -> None:
    conj = CompleteConjugator("es")
    estar = json.loads(str(conj.conjugate("estar")._moods_conjugation))
    estar_presente = pick(estar["indicativo"]["presente"], PICK)
    verbs = []
    for rank, (inf, english, group) in enumerate(VERBS, start=1):
        notes = {t: n for (v, t), n in NOTES.items() if v == inf}
        entry = dict(infinitive=inf, english=english, rank=rank, group=group,
                     forms=conjugate(conj, inf, estar_presente))
        if notes:
            entry["notes"] = notes
        verbs.append(entry)
    json.dump(dict(persons=PERSONS, tenses=TENSES, verbs=verbs), sys.stdout, ensure_ascii=False, indent=1)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
